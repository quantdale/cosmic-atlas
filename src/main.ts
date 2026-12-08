import { createCosmicAtlasApp } from './engine/preview25dApp.js';

export interface FatalStartupOptions {
  readonly appRoot?: HTMLElement | null;
  readonly onReload?: () => void;
}

function formatFatalMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : typeof err === 'string' ? err : String(err);
  const trimmed = raw.trim();
  return trimmed.length > 0
    ? trimmed
    : 'An unexpected error prevented Cosmic Atlas from initializing.';
}

/**
 * Renders an accessible, topmost fatal startup error overlay above any fixed
 * opaque `#app` root. Built strictly with `createElement` and `textContent`
 * (never parses strings as HTML) with defensive inline styles so it remains visible even
 * if external stylesheets fail to load.
 */
export function renderFatalStartupError(
  err: unknown,
  options: FatalStartupOptions = {}
): HTMLElement {
  const appRoot =
    options.appRoot !== undefined ? options.appRoot : document.querySelector<HTMLElement>('#app');
  if (appRoot) {
    appRoot.setAttribute('aria-hidden', 'true');
  }

  document.getElementById('atlas-fatal-error')?.remove();

  const overlay = document.createElement('div');
  overlay.id = 'atlas-fatal-error';
  overlay.className = 'atlas-fatal-error';
  overlay.setAttribute('role', 'alert');
  overlay.setAttribute('aria-live', 'assertive');
  overlay.setAttribute('aria-atomic', 'true');
  overlay.style.position = 'fixed';
  overlay.style.inset = '0';
  overlay.style.zIndex = '9999';
  overlay.style.display = 'flex';
  overlay.style.alignItems = 'center';
  overlay.style.justifyContent = 'center';
  overlay.style.background = 'rgba(5, 6, 12, 0.96)';
  overlay.style.color = '#f2f5ff';
  overlay.style.padding = '24px';

  const card = document.createElement('div');
  card.className = 'atlas-fatal-card';

  const heading = document.createElement('h1');
  heading.textContent = 'Cosmic Atlas failed to start';

  const message = document.createElement('p');
  message.className = 'atlas-fatal-message';
  message.textContent = formatFatalMessage(err);

  const retryBtn = document.createElement('button');
  retryBtn.type = 'button';
  retryBtn.className = 'atlas-fatal-retry';
  retryBtn.textContent = 'Reload Atlas';
  retryBtn.style.minHeight = '44px';
  retryBtn.style.minWidth = '44px';
  const handleReload = options.onReload ?? (() => window.location.reload());
  retryBtn.addEventListener('click', () => {
    handleReload();
  });

  card.append(heading, message, retryBtn);
  overlay.append(card);
  document.body.append(overlay);
  retryBtn.focus();

  return overlay;
}

async function boot(): Promise<void> {
  const root = document.querySelector<HTMLElement>('#app');
  if (!root) throw new Error('#app root element not found');
  await createCosmicAtlasApp(root);
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  boot().catch((err: unknown) => {
    renderFatalStartupError(err);
  });
}
