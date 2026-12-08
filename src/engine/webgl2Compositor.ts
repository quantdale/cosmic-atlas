/**
 * Zero-dependency WebGL2 2.5D Layer Compositor (ADR-001 Provisional Primary).
 *
 * Renders 5-8 layered WebP artworks with bounded parallax, normal/screen/additive
 * blending, 1-draw-call seeded foreground dust particles, optional inexpensive 2D
 * fragment accents (`radial-shimmer`, `corona-pulse`), two-scene zoom-crossfade
 * transitions, deterministic `gl.deleteTexture` disposal, and context-loss hooks.
 */

import type { BlendMode, QualityTier, ShaderAccent } from '../universe/schema.js';
import { computeLayerTransform } from './camera25d.js';
import type {
  CompositorLayerInput,
  CompositorRenderState,
  CompositorSceneHandle,
  CompositorStatus,
  LayerCompositor
} from './types.js';

interface UploadedLayer {
  readonly id: string;
  readonly texture: WebGLTexture;
  readonly texAspect: number;
  readonly parallaxFactor: number;
  readonly overscan: number;
  readonly blendMode: BlendMode;
  readonly accentCode: number;
  readonly opacity: number;
  readonly idleAmplitude: number;
  readonly idlePeriodSec: number;
  readonly decodedRgbaBytes: number;
}

interface UploadedScene {
  readonly sceneId: string;
  readonly layers: readonly UploadedLayer[];
  readonly estimatedVramBytes: number;
}

const LAYER_VS = `#version 300 es
in vec2 aPos;
uniform vec4 uTransform; // xy = offset NDC, zw = scale NDC
uniform float uFlipY;    // 0.0 for ImageBitmap textures, 1.0 for FBO blit
out vec2 vUv;
void main() {
  float rawV = 0.5 - aPos.y * 0.5;
  vUv = vec2(aPos.x * 0.5 + 0.5, mix(rawV, 1.0 - rawV, uFlipY));
  gl_Position = vec4(aPos * uTransform.zw + uTransform.xy, 0.0, 1.0);
}
`;

const LAYER_FS = `#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uOpacity;
uniform int uAccent;
uniform float uTime;
out vec4 outColor;

void main() {
  vec2 uv = vUv;
  float pulse = 1.0;
  if (uAccent == 1) {
    // Subtle radial gravitational shimmer for stylized black hole (eventide-maw)
    vec2 d = uv - vec2(0.5);
    float r = length(d) + 0.001;
    float wave = sin(r * 28.0 - uTime * 1.4) * 0.0035;
    float ring = smoothstep(0.46, 0.14, r) * smoothstep(0.05, 0.16, r);
    uv += (d / r) * wave * ring;
  } else if (uAccent == 2) {
    // Gentle corona/beam luminescence pulse
    pulse = 0.94 + 0.06 * sin(uTime * 1.2);
  }
  vec4 tex = texture(uTex, uv);
  float a = tex.a * uOpacity;
  outColor = vec4((tex.rgb * pulse) * a, a);
}
`;

const PARTICLE_VS = `#version 300 es
in vec3 aSeed; // x, y in [0,1], z = depth [0.4, 0.95]
uniform vec2 uPan;
uniform float uTime;
uniform float uPointScale;
out float vAlpha;
void main() {
  float drift = uTime * 0.006 * aSeed.z;
  float px = fract(aSeed.x - uPan.x * aSeed.z + drift);
  float py = fract(aSeed.y - uPan.y * aSeed.z + drift * 0.35);
  gl_Position = vec4(px * 2.0 - 1.0, 1.0 - py * 2.0, 0.0, 1.0);
  gl_PointSize = (1.6 + aSeed.z * 2.4) * uPointScale;
  vAlpha = 0.25 + 0.45 * (0.5 + 0.5 * sin(uTime * (0.7 + aSeed.z) + aSeed.x * 31.4));
}
`;

const PARTICLE_FS = `#version 300 es
precision mediump float;
in float vAlpha;
uniform float uGlobalAlpha;
out vec4 outColor;
void main() {
  vec2 c = gl_PointCoord - vec2(0.5);
  float d = dot(c, c);
  if (d > 0.25) discard;
  float soft = smoothstep(0.25, 0.02, d);
  outColor = vec4(1.0, 0.89, 0.72, soft * vAlpha * uGlobalAlpha);
}
`;

function accentToCode(accent: ShaderAccent): number {
  if (accent === 'radial-shimmer') return 1;
  if (accent === 'corona-pulse') return 2;
  return 0;
}

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('WebGL2Compositor: failed to allocate shader.');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? 'unknown error';
    gl.deleteShader(shader);
    throw new Error(`WebGL2Compositor: shader compile failed: ${log}`);
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!prog) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    throw new Error('WebGL2Compositor: failed to allocate program.');
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog) ?? 'unknown link error';
    gl.deleteProgram(prog);
    throw new Error(`WebGL2Compositor: program link failed: ${log}`);
  }
  return prog;
}

const MAX_PARTICLES = 160;

export class WebGL2Compositor implements LayerCompositor {
  readonly backend = 'webgl2' as const;

  private readonly canvas: HTMLCanvasElement;
  private readonly gl: WebGL2RenderingContext;
  private layerProg: WebGLProgram;
  private particleProg: WebGLProgram;
  private quadVao: WebGLVertexArrayObject;
  private quadBuf: WebGLBuffer;
  private particleVao: WebGLVertexArrayObject;
  private particleBuf: WebGLBuffer;

  private uTransform: WebGLUniformLocation | null = null;
  private uFlipY: WebGLUniformLocation | null = null;
  private uOpacity: WebGLUniformLocation | null = null;
  private uAccent: WebGLUniformLocation | null = null;
  private uTime: WebGLUniformLocation | null = null;
  private uParticlePan: WebGLUniformLocation | null = null;
  private uParticleTime: WebGLUniformLocation | null = null;
  private uParticleScale: WebGLUniformLocation | null = null;
  private uParticleAlpha: WebGLUniformLocation | null = null;

  private scratchFbo: WebGLFramebuffer | null = null;
  private scratchTex: WebGLTexture | null = null;
  private scratchW = 0;
  private scratchH = 0;

  private readonly scenes = new Map<string, UploadedScene>();
  private readonly lostHandlers = new Set<() => void>();
  private readonly restoredHandlers = new Set<() => void>();
  private contextLostState = false;
  private lastDrawCalls = 0;
  private disposed = false;

  private readonly handleContextLost = (event: Event): void => {
    event.preventDefault();
    this.contextLostState = true;
    this.releaseScratchTarget();
    this.scenes.clear();
    for (const fn of this.lostHandlers) fn();
  };

  private readonly handleContextRestored = (): void => {
    this.contextLostState = false;
    this.initPipeline();
    for (const fn of this.restoredHandlers) fn();
  };

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'default',
      preserveDrawingBuffer: false
    });
    if (!gl) {
      throw new Error('WebGL2Compositor: WebGL2 context unavailable.');
    }
    this.canvas = canvas;
    this.gl = gl;

    this.layerProg = createProgram(gl, LAYER_VS, LAYER_FS);
    this.particleProg = createProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.quadVao = gl.createVertexArray()!;
    this.quadBuf = gl.createBuffer()!;
    this.particleVao = gl.createVertexArray()!;
    this.particleBuf = gl.createBuffer()!;

    this.setupBuffersAndUniforms();

    canvas.addEventListener('webglcontextlost', this.handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored, false);
  }

  private initPipeline(): void {
    const gl = this.gl;
    this.layerProg = createProgram(gl, LAYER_VS, LAYER_FS);
    this.particleProg = createProgram(gl, PARTICLE_VS, PARTICLE_FS);
    this.quadVao = gl.createVertexArray()!;
    this.quadBuf = gl.createBuffer()!;
    this.particleVao = gl.createVertexArray()!;
    this.particleBuf = gl.createBuffer()!;
    this.setupBuffersAndUniforms();
  }

  private setupBuffersAndUniforms(): void {
    const gl = this.gl;

    gl.bindVertexArray(this.quadVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(this.layerProg, 'aPos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    this.uTransform = gl.getUniformLocation(this.layerProg, 'uTransform');
    this.uFlipY = gl.getUniformLocation(this.layerProg, 'uFlipY');
    this.uOpacity = gl.getUniformLocation(this.layerProg, 'uOpacity');
    this.uAccent = gl.getUniformLocation(this.layerProg, 'uAccent');
    this.uTime = gl.getUniformLocation(this.layerProg, 'uTime');

    // Deterministic seeded foreground dust coordinates
    const seeds = new Float32Array(MAX_PARTICLES * 3);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      seeds[i * 3] = ((i * 73 + 19) % 997) / 997;
      seeds[i * 3 + 1] = ((i * 197 + 43) % 991) / 991;
      seeds[i * 3 + 2] = 0.4 + ((i * 41 + 11) % 55) / 100;
    }
    gl.bindVertexArray(this.particleVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.particleBuf);
    gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    const seedLoc = gl.getAttribLocation(this.particleProg, 'aSeed');
    gl.enableVertexAttribArray(seedLoc);
    gl.vertexAttribPointer(seedLoc, 3, gl.FLOAT, false, 0, 0);

    this.uParticlePan = gl.getUniformLocation(this.particleProg, 'uPan');
    this.uParticleTime = gl.getUniformLocation(this.particleProg, 'uTime');
    this.uParticleScale = gl.getUniformLocation(this.particleProg, 'uPointScale');
    this.uParticleAlpha = gl.getUniformLocation(this.particleProg, 'uGlobalAlpha');

    gl.bindVertexArray(null);
  }

  resize(backingWidth: number, backingHeight: number): void {
    if (this.disposed) return;
    const w = Math.max(1, Math.round(backingWidth));
    const h = Math.max(1, Math.round(backingHeight));
    if (this.canvas.width !== w) this.canvas.width = w;
    if (this.canvas.height !== h) this.canvas.height = h;
    if ((this.scratchFbo || this.scratchTex) && (this.scratchW !== w || this.scratchH !== h)) {
      this.releaseScratchTarget();
    }
    if (!this.contextLostState) {
      this.gl.viewport(0, 0, w, h);
    }
  }

  uploadScene(sceneId: string, layers: readonly CompositorLayerInput[]): CompositorSceneHandle {
    if (this.disposed) {
      for (const layer of layers) {
        layer.bitmap.close();
      }
      return { sceneId, layerCount: 0, estimatedVramBytes: 0 };
    }
    if (this.contextLostState) {
      for (const layer of layers) {
        layer.bitmap.close();
      }
      throw new Error('WebGL2Compositor: cannot upload scene while graphics context is lost.');
    }
    this.unloadScene(sceneId);

    const gl = this.gl;
    const uploaded: UploadedLayer[] = [];
    let totalBytes = 0;

    for (const layer of layers) {
      const texture = gl.createTexture();
      if (!texture) {
        layer.bitmap.close();
        continue;
      }
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const texAspect = layer.bitmap.width / Math.max(1, layer.bitmap.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer.bitmap);
      // Close decoded ImageBitmap immediately after GPU upload to keep RAM minimal
      layer.bitmap.close();

      uploaded.push({
        id: layer.id,
        texture,
        texAspect,
        parallaxFactor: layer.parallaxFactor,
        overscan: layer.overscan,
        blendMode: layer.blendMode,
        accentCode: accentToCode(layer.shaderAccent),
        opacity: layer.opacity,
        idleAmplitude: layer.idleAmplitude,
        idlePeriodSec: layer.idlePeriodSec,
        decodedRgbaBytes: layer.decodedRgbaBytes
      });
      totalBytes += layer.decodedRgbaBytes;
    }

    this.scenes.set(sceneId, { sceneId, layers: uploaded, estimatedVramBytes: totalBytes });
    return { sceneId, layerCount: uploaded.length, estimatedVramBytes: totalBytes };
  }

  hasScene(sceneId: string): boolean {
    return this.scenes.has(sceneId);
  }

  unloadScene(sceneId: string): void {
    const existing = this.scenes.get(sceneId);
    if (!existing) return;
    this.scenes.delete(sceneId);
    if (!this.contextLostState) {
      for (const layer of existing.layers) {
        this.gl.deleteTexture(layer.texture);
      }
    }
  }

  private applyBlend(mode: BlendMode): void {
    const gl = this.gl;
    if (mode === 'additive') {
      gl.blendFunc(gl.ONE, gl.ONE);
    } else if (mode === 'screen') {
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
    } else {
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
  }

  private ensureScratchTarget(w: number, h: number): boolean {
    if (w <= 0 || h <= 0) return false;
    if (this.scratchFbo && this.scratchTex && this.scratchW === w && this.scratchH === h) {
      return true;
    }
    this.releaseScratchTarget();
    const gl = this.gl;
    const fbo = gl.createFramebuffer();
    const tex = gl.createTexture();
    if (!fbo || !tex) {
      if (fbo) gl.deleteFramebuffer(fbo);
      if (tex) gl.deleteTexture(tex);
      return false;
    }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!complete) {
      gl.deleteFramebuffer(fbo);
      gl.deleteTexture(tex);
      return false;
    }
    this.scratchFbo = fbo;
    this.scratchTex = tex;
    this.scratchW = w;
    this.scratchH = h;
    return true;
  }

  private releaseScratchTarget(): void {
    if (!this.contextLostState) {
      if (this.scratchFbo) this.gl.deleteFramebuffer(this.scratchFbo);
      if (this.scratchTex) this.gl.deleteTexture(this.scratchTex);
    }
    this.scratchFbo = null;
    this.scratchTex = null;
    this.scratchW = 0;
    this.scratchH = 0;
  }

  private drawScene(
    scene: UploadedScene,
    camX: number,
    camY: number,
    camZoom: number,
    alphaMul: number,
    timeSec: number,
    disableAmbient: boolean
  ): number {
    const gl = this.gl;
    gl.useProgram(this.layerProg);
    gl.bindVertexArray(this.quadVao);
    gl.uniform1f(this.uFlipY, 0.0);
    let draws = 0;

    for (const layer of scene.layers) {
      this.applyBlend(layer.blendMode);
      const t = computeLayerTransform(
        { x: camX, y: camY, zoom: camZoom },
        layer.parallaxFactor,
        { width: this.canvas.width, height: this.canvas.height },
        {
          overscan: layer.overscan,
          texAspect: layer.texAspect,
          idleAmplitude: layer.idleAmplitude,
          idlePeriodSec: layer.idlePeriodSec,
          timeSec,
          ambientDrift: !disableAmbient
        }
      );
      const offX = t.shiftX * 2.0 * t.scaleX;
      const offY = -t.shiftY * 2.0 * t.scaleY;

      gl.uniform4f(this.uTransform, offX, offY, t.scaleX, t.scaleY);
      gl.uniform1f(this.uOpacity, layer.opacity * alphaMul);
      gl.uniform1i(this.uAccent, disableAmbient ? 0 : layer.accentCode);
      gl.uniform1f(this.uTime, timeSec);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, layer.texture);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      draws += 1;
    }
    return draws;
  }

  render(state: CompositorRenderState): void {
    if (this.disposed || this.contextLostState) return;
    const gl = this.gl;
    const w = this.canvas.width;
    const h = this.canvas.height;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0.02, 0.024, 0.047, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);

    let draws = 0;
    const primary = this.scenes.get(state.primarySceneId);
    const disableAmbient = state.reducedMotion || state.ambientDrift === false;

    if (state.transition) {
      const t = Math.min(1, Math.max(0, state.transition.progress));
      const outgoing = this.scenes.get(state.transition.outgoingSceneId);
      const zoomBoost = state.reducedMotion
        ? 0
        : state.transition.direction === 'in'
          ? 0.22
          : -0.14;
      if (outgoing) {
        const outZoom = Math.max(1.0, state.transition.outgoingCamera.zoom + zoomBoost * t);
        const ax = (state.transition.anchor.x - 0.5) * (state.reducedMotion ? 0 : t * 0.14);
        const ay = (state.transition.anchor.y - 0.5) * (state.reducedMotion ? 0 : t * 0.14);
        draws += this.drawScene(
          outgoing,
          state.transition.outgoingCamera.x + ax,
          state.transition.outgoingCamera.y + ay,
          outZoom,
          1,
          state.timeSec,
          disableAmbient
        );
      }
      if (primary) {
        const inZoom = Math.max(
          1.0,
          state.reducedMotion
            ? state.primaryCamera.zoom
            : state.primaryCamera.zoom +
                (1 - t) * (state.transition.direction === 'in' ? -0.06 : 0.12)
        );
        if (outgoing && this.ensureScratchTarget(w, h) && this.scratchFbo && this.scratchTex) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, this.scratchFbo);
          gl.viewport(0, 0, w, h);
          gl.clearColor(0.02, 0.024, 0.047, 1.0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.colorMask(true, true, true, false);
          draws += this.drawScene(
            primary,
            state.primaryCamera.x,
            state.primaryCamera.y,
            inZoom,
            1.0,
            state.timeSec,
            disableAmbient
          );
          gl.colorMask(true, true, true, true);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.viewport(0, 0, w, h);

          // Blit composed incoming scene once over outgoing at weight `t`.
          // LAYER_FS outputs premultiplied `(tex.rgb * t, t)`, so ONE + ONE_MINUS_SRC_ALPHA
          // produces `t * B_comp + (1 - t) * A_comp` with zero quadratic darkening.
          gl.useProgram(this.layerProg);
          gl.bindVertexArray(this.quadVao);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          gl.uniform4f(this.uTransform, 0, 0, 1, 1);
          gl.uniform1f(this.uFlipY, 1.0);
          gl.uniform1f(this.uOpacity, t);
          gl.uniform1i(this.uAccent, 0);
          gl.uniform1f(this.uTime, state.timeSec);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, this.scratchTex);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          draws += 1;
        } else {
          this.releaseScratchTarget();
          draws += this.drawScene(
            primary,
            state.primaryCamera.x,
            state.primaryCamera.y,
            inZoom,
            t,
            state.timeSec,
            disableAmbient
          );
        }
      } else {
        this.releaseScratchTarget();
      }
    } else {
      this.releaseScratchTarget();
      if (primary) {
        draws += this.drawScene(
          primary,
          state.primaryCamera.x,
          state.primaryCamera.y,
          state.primaryCamera.zoom,
          1.0,
          state.timeSec,
          disableAmbient
        );
      }
    }

    // 1-draw-call seeded foreground dust particles
    const particleCount = Math.min(
      MAX_PARTICLES,
      Math.max(0, Math.round(state.particleCap * state.particleDensity))
    );
    if (particleCount > 0) {
      gl.useProgram(this.particleProg);
      gl.bindVertexArray(this.particleVao);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.uniform2f(this.uParticlePan, state.primaryCamera.x, state.primaryCamera.y);
      gl.uniform1f(this.uParticleTime, disableAmbient ? 0 : state.timeSec);
      gl.uniform1f(this.uParticleScale, Math.max(1, this.canvas.width / 1280));
      gl.uniform1f(this.uParticleAlpha, 0.72);
      gl.drawArrays(gl.POINTS, 0, particleCount);
      draws += 1;
    }

    gl.bindVertexArray(null);
    this.lastDrawCalls = draws;
  }

  onContextLost(handler: () => void): () => void {
    this.lostHandlers.add(handler);
    return () => this.lostHandlers.delete(handler);
  }

  onContextRestored(handler: () => void): () => void {
    this.restoredHandlers.add(handler);
    return () => this.restoredHandlers.delete(handler);
  }

  status(tier: QualityTier): CompositorStatus {
    let textures = 0;
    let sceneVramBytes = 0;
    for (const s of this.scenes.values()) {
      textures += s.layers.length;
      sceneVramBytes += s.estimatedVramBytes;
    }
    const scratchLive = Boolean(
      this.scratchFbo &&
      this.scratchTex &&
      this.scratchW > 0 &&
      this.scratchH > 0 &&
      !this.contextLostState
    );
    const scratchTargetCount = scratchLive ? 1 : 0;
    const scratchVramBytes = scratchLive ? this.scratchW * this.scratchH * 4 : 0;
    return {
      backend: 'webgl2',
      contextLost: this.contextLostState,
      backingWidth: this.canvas.width,
      backingHeight: this.canvas.height,
      uploadedTextureCount: textures,
      scratchTargetCount,
      sceneVramBytes,
      scratchVramBytes,
      estimatedVramBytes: sceneVramBytes + scratchVramBytes,
      lastDrawCalls: this.lastDrawCalls,
      tier
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.lostHandlers.clear();
    this.restoredHandlers.clear();

    for (const id of [...this.scenes.keys()]) {
      this.unloadScene(id);
    }
    this.releaseScratchTarget();
    if (!this.contextLostState) {
      const gl = this.gl;
      gl.deleteBuffer(this.quadBuf);
      gl.deleteVertexArray(this.quadVao);
      gl.deleteBuffer(this.particleBuf);
      gl.deleteVertexArray(this.particleVao);
      gl.deleteProgram(this.layerProg);
      gl.deleteProgram(this.particleProg);
    }
  }
}
