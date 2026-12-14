interface BgStar {
  x: number;
  y: number;
  depth: number; // 0.25 .. 1.0
  radius: number;
  phase: number;
  twinkleSpeed: number;
  tint: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  length: number;
  color: string;
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  isConfetti: boolean;
  rotation: number;
  spin: number;
}

export interface StarfieldController {
  setThemeColors(accent: string, secondary: string, isLightMode: boolean): void;
  setPointer(nx: number, ny: number): void;
  spawnShootingStar(clientX?: number, clientY?: number): void;
  spawnSparkleBurst(clientX: number, clientY: number, color?: string, count?: number): void;
  spawnConfetti(colorA: string, colorB: string): void;
  destroy(): void;
}

const STAR_TINTS_DARK = ['#fff6dc', '#cfe5ff', '#ffe2b8', '#e2d4ff', '#ffffff'] as const;
const STAR_TINTS_LIGHT = ['#8a6530', '#4f5d84', '#b07839', '#6e4c7a', '#3d4c6b'] as const;

export function createStarfieldCanvas(canvas: HTMLCanvasElement): StarfieldController {
  const ctx = canvas.getContext('2d');
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let accentColor = '#ffd27d';
  let secondaryColor = '#7cc6ff';
  let isLightMode = false;

  let targetPointerX = 0;
  let targetPointerY = 0;
  let pointerX = 0;
  let pointerY = 0;

  let stars: BgStar[] = [];
  const shootingStars: ShootingStar[] = [];
  const particles: SparkleParticle[] = [];

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function buildStars(): void {
    const count = Math.min(180, Math.max(75, Math.floor((width * height) / 11000)));
    const palette = isLightMode ? STAR_TINTS_LIGHT : STAR_TINTS_DARK;
    stars = Array.from({ length: count }, () => {
      const depth = 0.22 + Math.random() * 0.78;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        depth,
        radius: 0.65 + depth * 1.55,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.8 + Math.random() * 2.1,
        tint: palette[Math.floor(Math.random() * palette.length)] ?? '#fff6dc',
      };
    });
  }

  function resize(): void {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    buildStars();
  }

  function spawnShootingStar(clientX?: number, clientY?: number): void {
    if (reducedMotion) return;
    const startX =
      typeof clientX === 'number' ? clientX : width * (0.12 + Math.random() * 0.76);
    const startY =
      typeof clientY === 'number' ? clientY : height * (0.06 + Math.random() * 0.36);
    const angle = (Math.PI / 180) * (20 + Math.random() * 28) * (Math.random() > 0.35 ? 1 : -1);
    const speed = 560 + Math.random() * 340;
    const dir = startX > width * 0.6 ? -1 : 1;

    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed * dir,
      vy: Math.abs(Math.sin(angle)) * speed + 90,
      life: 0,
      maxLife: 0.65 + Math.random() * 0.4,
      length: 75 + Math.random() * 70,
      color: Math.random() > 0.4 ? accentColor : secondaryColor,
    });
  }

  function spawnSparkleBurst(
    clientX: number,
    clientY: number,
    color = accentColor,
    count = 18
  ): void {
    const total = reducedMotion ? Math.min(6, count) : count;
    for (let i = 0; i < total; i += 1) {
      const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.35;
      const speed = 42 + Math.random() * 145;
      particles.push({
        x: clientX,
        y: clientY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.8 + Math.random() * 2.8,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.55,
        color: i % 3 === 0 ? '#ffffff' : color,
        isConfetti: false,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 6,
      });
    }
  }

  function spawnConfetti(colorA: string, colorB: string): void {
    const colors = [colorA, colorB, '#fff3c4', '#ffffff', '#ff9ec7'];
    const count = reducedMotion ? 20 : 68;
    const originX = width * 0.5;
    const originY = height * 0.42;

    for (let i = 0; i < count; i += 1) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.1;
      const speed = 160 + Math.random() * 340;
      particles.push({
        x: originX + (Math.random() - 0.5) * 180,
        y: originY + (Math.random() - 0.5) * 60,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        size: 4 + Math.random() * 5,
        life: 0,
        maxLife: 1.45 + Math.random() * 1.1,
        color: colors[i % colors.length] ?? colorA,
        isConfetti: true,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 11,
      });
    }
  }

  let rafId = 0;
  let lastTime = performance.now();
  let ambientMeteorTimer = 4.2;

  function render(now: number): void {
    rafId = window.requestAnimationFrame(render);
    if (!ctx) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    // Smooth pointer parallax drift
    const lerp = reducedMotion ? 0.02 : 0.065;
    pointerX += (targetPointerX - pointerX) * lerp;
    pointerY += (targetPointerY - pointerY) * lerp;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Subtle atmospheric radial nebula glow behind diorama
    const glow = ctx.createRadialGradient(
      width * 0.5 + pointerX * 36,
      height * 0.46 + pointerY * 24,
      20,
      width * 0.5,
      height * 0.48,
      Math.max(width, height) * 0.65
    );
    glow.addColorStop(0, isLightMode ? 'rgba(255, 214, 145, 0.22)' : 'rgba(255, 210, 125, 0.09)');
    glow.addColorStop(0.5, isLightMode ? 'rgba(130, 165, 220, 0.08)' : 'rgba(124, 198, 255, 0.05)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    const t = now * 0.001;

    // Twinkling multi-depth stars
    for (const star of stars) {
      const parallax = reducedMotion ? 0 : 28 * star.depth;
      const sx = (star.x - pointerX * parallax + width) % width;
      const sy = (star.y - pointerY * parallax + height) % height;
      const twinkle = reducedMotion
        ? 0.72
        : 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * star.twinkleSpeed + star.phase));

      ctx.globalAlpha = (isLightMode ? 0.45 : 0.9) * twinkle * (0.45 + star.depth * 0.55);
      ctx.fillStyle = star.tint;
      ctx.beginPath();
      ctx.arc(sx, sy, star.radius, 0, Math.PI * 2);
      ctx.fill();

      // Tiny 4-point glint on bright foreground stars
      if (star.depth > 0.8 && twinkle > 0.78) {
        const arm = star.radius * 3.1;
        ctx.strokeStyle = star.tint;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(sx - arm, sy);
        ctx.lineTo(sx + arm, sy);
        ctx.moveTo(sx, sy - arm);
        ctx.lineTo(sx, sy + arm);
        ctx.stroke();
      }
    }

    // Occasional ambient shooting star
    if (!reducedMotion) {
      ambientMeteorTimer -= dt;
      if (ambientMeteorTimer <= 0) {
        spawnShootingStar();
        ambientMeteorTimer = 5.5 + Math.random() * 6.5;
      }
    }

    // Shooting stars
    for (let i = shootingStars.length - 1; i >= 0; i -= 1) {
      const m = shootingStars[i];
      if (!m) continue;
      m.life += dt;
      if (m.life >= m.maxLife) {
        shootingStars.splice(i, 1);
        continue;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;

      const progress = m.life / m.maxLife;
      const alpha = Math.sin(progress * Math.PI);
      const speed = Math.hypot(m.vx, m.vy) || 1;
      const tailX = m.x - (m.vx / speed) * m.length;
      const tailY = m.y - (m.vy / speed) * m.length;

      const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.28, m.color);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.globalAlpha = alpha * (isLightMode ? 0.72 : 0.95);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(m.x, m.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sparkle bursts & celebratory confetti
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      if (!p) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      if (p.isConfetti) {
        p.vy += 320 * dt;
        p.vx *= 0.985;
      } else {
        p.vx *= 0.94;
        p.vy *= 0.94;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.spin * dt;

      const fade = 1 - p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.isConfetti) {
        ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
      } else {
        // 4-point star sparkle
        const r = p.size * (0.6 + fade * 0.6);
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.6);
        ctx.quadraticCurveTo(0, 0, r * 1.6, 0);
        ctx.quadraticCurveTo(0, 0, 0, r * 1.6);
        ctx.quadraticCurveTo(0, 0, -r * 1.6, 0);
        ctx.quadraticCurveTo(0, 0, 0, -r * 1.6);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  resize();
  window.addEventListener('resize', resize);
  rafId = window.requestAnimationFrame(render);

  return {
    setThemeColors(accent: string, secondary: string, lightMode: boolean): void {
      accentColor = accent;
      secondaryColor = secondary;
      if (isLightMode !== lightMode) {
        isLightMode = lightMode;
        buildStars();
      }
    },
    setPointer(nx: number, ny: number): void {
      targetPointerX = Math.max(-1, Math.min(1, nx));
      targetPointerY = Math.max(-1, Math.min(1, ny));
    },
    spawnShootingStar,
    spawnSparkleBurst,
    spawnConfetti,
    destroy(): void {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    },
  };
}
