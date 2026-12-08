/**
 * Minimal inline SVG icon factory and session-unique DOM id generator.
 * Pure DOM (createElementNS, zero innerHTML).
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

interface IconPath {
  d: string;
  filled?: boolean;
}

const ICON_PATHS = {
  close: [{ d: 'M4 4l8 8M12 4l-8 8' }],
  search: [{ d: 'M10.8 10.8l3 3M11.5 7a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0' }],
  explore: [{ d: 'M14 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0M10.7 5.3L9 9l-3.7 1.7L7 7z' }],
  chevronRight: [{ d: 'M6 3.5l4.5 4.5-4.5 4.5' }],
  play: [{ d: 'M5 3.4l8.2 4.6-8.2 4.6z', filled: true }],
  pause: [{ d: 'M6.2 4v8' }, { d: 'M9.8 4v8' }],
  reset: [{ d: 'M13.2 8a5.2 5.2 0 1 1-1.6-3.75' }, { d: 'M13.4 3v3.3h-3.3' }],
  panel: [{ d: 'M2.4 3.4h11.2v9.2H2.4z' }, { d: 'M9.9 3.4v9.2' }]
} as const satisfies Record<string, readonly IconPath[]>;

export type AtlasIconName = keyof typeof ICON_PATHS;

/** Build an inline SVG icon. Decorative by default (`aria-hidden`). */
export function createIcon(name: AtlasIconName, size = 14): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.classList.add('atlas-icon');
  for (const spec of ICON_PATHS[name]) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', spec.d);
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.5');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    path.setAttribute('fill', 'filled' in spec && spec.filled === true ? 'currentColor' : 'none');
    svg.append(path);
  }
  return svg;
}

let uniqueIdCounter = 0;

/** Stable per-session id for DOM pairing; never derived from user data. */
export function nextDomId(prefix: string): string {
  uniqueIdCounter += 1;
  return `${prefix}-u${uniqueIdCounter}`;
}
