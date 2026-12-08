import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFatalStartupError } from '../../src/main.js';

interface FakeElement {
  tagName: string;
  id: string;
  className: string;
  type?: string;
  textContent: string;
  style: Record<string, string>;
  attributes: Map<string, string>;
  children: FakeElement[];
  listeners: Map<string, (() => void)[]>;
  focused: boolean;
  removed: boolean;
  setAttribute(name: string, value: string): void;
  getAttribute(name: string): string | null;
  append(...nodes: FakeElement[]): void;
  addEventListener(type: string, fn: () => void): void;
  click(): void;
  focus(): void;
  remove(): void;
}

function createFakeElement(tagName: string): FakeElement {
  const el: FakeElement = {
    tagName: tagName.toUpperCase(),
    id: '',
    className: '',
    textContent: '',
    style: {},
    attributes: new Map<string, string>(),
    children: [],
    listeners: new Map<string, (() => void)[]>(),
    focused: false,
    removed: false,
    setAttribute(name: string, value: string) {
      this.attributes.set(name, value);
    },
    getAttribute(name: string) {
      return this.attributes.get(name) ?? null;
    },
    append(...nodes: FakeElement[]) {
      this.children.push(...nodes);
    },
    addEventListener(type: string, fn: () => void) {
      const list = this.listeners.get(type) ?? [];
      list.push(fn);
      this.listeners.set(type, list);
    },
    click() {
      for (const fn of this.listeners.get('click') ?? []) fn();
    },
    focus() {
      this.focused = true;
    },
    remove() {
      this.removed = true;
    }
  };
  return el;
}

const originalDocument = globalThis.document;

afterEach(() => {
  if (originalDocument === undefined) {
    Reflect.deleteProperty(globalThis, 'document');
  } else {
    Object.defineProperty(globalThis, 'document', {
      value: originalDocument,
      configurable: true,
      writable: true
    });
  }
});

describe('renderFatalStartupError', () => {
  it('mounts an accessible topmost role="alert" overlay, hides #app, focuses Reload Atlas, and wires onReload', () => {
    const appRoot = createFakeElement('div');
    appRoot.id = 'app';
    const body = createFakeElement('body');
    const priorOverlay = createFakeElement('div');
    priorOverlay.id = 'atlas-fatal-error';

    const fakeDocument = {
      body,
      createElement: vi.fn((tag: string) => createFakeElement(tag)),
      querySelector: vi.fn((selector: string) => (selector === '#app' ? appRoot : null)),
      getElementById: vi.fn((id: string) => (id === 'atlas-fatal-error' ? priorOverlay : null))
    };

    Object.defineProperty(globalThis, 'document', {
      value: fakeDocument,
      configurable: true,
      writable: true
    });

    const onReload = vi.fn();
    const overlay = renderFatalStartupError(new Error('Manifest HTTP 500'), {
      onReload
    }) as unknown as FakeElement;

    expect(priorOverlay.removed).toBe(true);
    expect(appRoot.getAttribute('aria-hidden')).toBe('true');
    expect(body.children).toContain(overlay);
    expect(overlay.id).toBe('atlas-fatal-error');
    expect(overlay.className).toBe('atlas-fatal-error');
    expect(overlay.getAttribute('role')).toBe('alert');
    expect(overlay.getAttribute('aria-live')).toBe('assertive');
    expect(overlay.getAttribute('aria-atomic')).toBe('true');
    expect(overlay.style['position']).toBe('fixed');
    expect(overlay.style['zIndex']).toBe('9999');

    const card = overlay.children[0];
    expect(card?.className).toBe('atlas-fatal-card');
    expect(card?.children[0]?.tagName).toBe('H1');
    expect(card?.children[0]?.textContent).toBe('Cosmic Atlas failed to start');
    expect(card?.children[1]?.className).toBe('atlas-fatal-message');
    expect(card?.children[1]?.textContent).toBe('Manifest HTTP 500');

    const button = card?.children[2];
    expect(button?.tagName).toBe('BUTTON');
    expect(button?.className).toBe('atlas-fatal-retry');
    expect(button?.textContent).toBe('Reload Atlas');
    expect(button?.style['minHeight']).toBe('44px');
    expect(button?.style['minWidth']).toBe('44px');
    expect(button?.focused).toBe(true);

    button?.click();
    expect(onReload).toHaveBeenCalledTimes(1);
  });

  it('uses strictly safe DOM APIs with zero innerHTML in src/main.ts', () => {
    const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
    const mainSource = readFileSync(join(repoRoot, 'src', 'main.ts'), 'utf8');
    expect(mainSource).not.toMatch(/\b(innerHTML|outerHTML|insertAdjacentHTML)\b/);
  });
});
