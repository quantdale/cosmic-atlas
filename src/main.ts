import { createCosmicAtlasApp } from './engine/preview25dApp.js';

async function boot(): Promise<void> {
  const root = document.querySelector<HTMLElement>('#app');
  if (!root) throw new Error('#app root element not found');
  await createCosmicAtlasApp(root);
}

boot().catch((err: unknown) => {
  // Last-resort fatal overlay; uses textContent so no string is parsed as HTML.
  const notice = document.createElement('p');
  notice.className = 'noscript-warning';
  notice.textContent = `Fatal startup error: ${String(err)}`;
  document.body.append(notice);
});
