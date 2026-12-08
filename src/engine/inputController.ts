/**
 * Cosmic Atlas 2.5D — Unified Input Controller.
 *
 * Handles pointer drag pan, cursor-anchored wheel zoom, touch pan + two-finger
 * pinch zoom, and keyboard shortcuts with strict UI/canvas event isolation.
 */

import type { Camera25D, ViewportRect } from './camera25d.js';

export interface InputControllerOptions {
  readonly canvas: HTMLCanvasElement;
  readonly getViewport: () => ViewportRect;
  readonly camera: Camera25D;
  readonly onResetCamera: () => void;
  readonly onOpenWayfinder: () => void;
  readonly onToggleHideUi: () => void;
  readonly onEscape: () => void;
  readonly isDialogOpen: () => boolean;
  readonly onInteraction?: () => void;
}

export interface InputControllerHandle {
  dispose(): void;
}

const UI_INTERACTIVE_SELECTOR =
  '.atlas-hud, #atlas-alerts, .atlas-settings-sheet, .atlas-wayfinder, .atlas-a11y-overlay, dialog, button, input, select, textarea, a, label';

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

function isUiTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return target.closest(UI_INTERACTIVE_SELECTOR) !== null;
}

interface PointerPos {
  x: number;
  y: number;
}

export function createInputController(options: InputControllerOptions): InputControllerHandle {
  const { canvas, camera } = options;
  const pointers = new Map<number, PointerPos>();
  let lastPinchDist = 0;
  let lastPinchMid: PointerPos | null = null;

  const notify = (): void => {
    options.onInteraction?.();
  };

  const getPinchMetrics = (): { dist: number; mid: PointerPos } | null => {
    if (pointers.size < 2) return null;
    const iter = pointers.values();
    const a = iter.next().value as PointerPos | undefined;
    const b = iter.next().value as PointerPos | undefined;
    if (!a || !b) return null;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    return {
      dist: Math.hypot(dx, dy),
      mid: { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 }
    };
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    if (isUiTarget(event.target)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    canvas.setPointerCapture?.(event.pointerId);
    const pinch = getPinchMetrics();
    if (pinch) {
      lastPinchDist = pinch.dist;
      lastPinchMid = pinch.mid;
    }
  };

  const onPointerMove = (event: PointerEvent): void => {
    const prev = pointers.get(event.pointerId);
    if (!prev) return;
    const next: PointerPos = { x: event.clientX, y: event.clientY };
    const viewport = options.getViewport();

    if (pointers.size === 1) {
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      pointers.set(event.pointerId, next);
      if (dx !== 0 || dy !== 0) {
        camera.panByPixels(dx * 0.85, dy * 0.85, viewport);
        notify();
      }
      return;
    }

    pointers.set(event.pointerId, next);
    const pinch = getPinchMetrics();
    if (pinch && lastPinchMid && lastPinchDist > 4 && pinch.dist > 4) {
      const ratio = pinch.dist / lastPinchDist;
      const rect = canvas.getBoundingClientRect();
      camera.zoomByFactor(
        ratio,
        { x: pinch.mid.x - rect.left, y: pinch.mid.y - rect.top },
        viewport
      );
      camera.panByPixels(pinch.mid.x - lastPinchMid.x, pinch.mid.y - lastPinchMid.y, viewport);
      lastPinchDist = pinch.dist;
      lastPinchMid = pinch.mid;
      notify();
    }
  };

  const onPointerUpOrCancel = (event: PointerEvent): void => {
    if (!pointers.has(event.pointerId)) return;
    pointers.delete(event.pointerId);
    if (canvas.hasPointerCapture?.(event.pointerId)) {
      canvas.releasePointerCapture?.(event.pointerId);
    }
    const pinch = getPinchMetrics();
    if (pinch) {
      lastPinchDist = pinch.dist;
      lastPinchMid = pinch.mid;
    } else {
      lastPinchDist = 0;
      lastPinchMid = null;
    }
  };

  const onWheel = (event: WheelEvent): void => {
    if (isUiTarget(event.target)) return;
    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const viewport = options.getViewport();
    const factor = event.deltaY < 0 ? 1.08 : 0.92;
    camera.zoomByFactor(
      factor,
      { x: event.clientX - rect.left, y: event.clientY - rect.top },
      viewport
    );
    notify();
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (options.isDialogOpen()) return;
    if (isEditableTarget(event.target)) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const key = event.key;
    const step = 0.03;

    if (key === 'k' || key === 'K' || key === '/') {
      event.preventDefault();
      options.onOpenWayfinder();
      return;
    }
    if (key === 'h' || key === 'H') {
      event.preventDefault();
      options.onToggleHideUi();
      return;
    }
    if (key === 'Escape') {
      event.preventDefault();
      options.onEscape();
      return;
    }
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
      camera.panByNormalized(-step, 0);
      notify();
    } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
      camera.panByNormalized(step, 0);
      notify();
    } else if (key === 'ArrowUp' || key === 'w' || key === 'W') {
      camera.panByNormalized(0, -step);
      notify();
    } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
      camera.panByNormalized(0, step);
      notify();
    } else if (key === '+' || key === '=') {
      camera.zoomByFactor(1.1);
      notify();
    } else if (key === '-' || key === '_') {
      camera.zoomByFactor(0.9);
      notify();
    } else if (key === '0') {
      options.onResetCamera();
      notify();
    }
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUpOrCancel);
  window.addEventListener('pointercancel', onPointerUpOrCancel);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);

  return {
    dispose(): void {
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUpOrCancel);
      window.removeEventListener('pointercancel', onPointerUpOrCancel);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      pointers.clear();
    }
  };
}
