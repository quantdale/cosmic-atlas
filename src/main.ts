import { mountStarlightStorybook } from './reboot/storybookApp.js';

export interface FatalStartupOptions {
  readonly appRoot?: HTMLElement | null;
  readonly onReload?: () => void;
}

function formatFatalMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : typeof err === 'string' ? err : String(err);
  const trimmed = raw.trim();
  return trimmed.length > 0
    ? trimmed
    : 'An unexpected error prevented Starlight Storybook from initializing.';
}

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
  overlay.style.background = 'rgba(8, 11, 26, 0.96)';
  overlay.style.color = '#faf4e6';
  overlay.style.padding = '24px';

  const card = document.createElement('div');
  card.style.maxWidth = '420px';
  card.style.textAlign = 'center';

  const heading = document.createElement('h1');
  heading.textContent = 'Starlight Storybook failed to start';

  const message = document.createElement('p');
  message.textContent = formatFatalMessage(err);

  const retryBtn = document.createElement('button');
  retryBtn.type = 'button';
  retryBtn.textContent = 'Reload Storybook';
  retryBtn.style.minHeight = '44px';
  retryBtn.style.padding = '10px 18px';
  retryBtn.style.borderRadius = '999px';
  retryBtn.style.cursor = 'pointer';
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

function boot(): void {
  const appRoot = document.querySelector<HTMLElement>('#app');
  if (!appRoot) {
    throw new Error('#app root element not found');
  }
  mountStarlightStorybook(appRoot);
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  try {
    boot();
  } catch (err: unknown) {
    renderFatalStartupError(err);
  }
}
