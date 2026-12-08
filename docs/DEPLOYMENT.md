# Deployment — provider-neutral release contract

Cosmic Atlas is a static client-side bundle with zero runtime server dependencies. This document defines the contract any static host must satisfy and how to verify it locally.

## Artifact

```bash
npm ci          # exact committed lockfile install
npm run build   # tsc --noEmit && vite build -> dist/
```

`dist/` is fully self-contained: hashed JS/CSS filenames, multi-tier scene artwork under `dist/assets/`, and no dev-server assumptions. The Playwright suite (`npm run e2e`) builds with `npm run build:e2e` and runs against `vite preview`.

## Host requirements (all mandatory)

1. **SPA fallback for deep links.** Routes like `/atlas/eventide-maw` and `/atlas/obsidian-rift?tier=balanced` are client-side routes; the host must serve `index.html` for unknown non-asset paths (history-API fallback).
2. **HTTPS.** Serve over HTTPS in production (`http://localhost` is exempt for local development).
3. **Cache policy.** Hashed assets (`dist/assets/*`) are immutable — serve with long `max-age` + `immutable`. `index.html` and `dist/assets/manifest.json` must be `no-cache` (or `must-revalidate`) so releases never strand a stale shell.
4. **No build-time secrets.** The bundle requires no API keys or private URLs and ships zero global test hooks (`npm run check:no-test-hook`).

## Reference host configurations (committed)

Validated by `tests/unit/deploymentContract.test.ts` (serves a temporary shell from a plain static server and asserts deep links return `index.html` while missing assets `.js`/`.webp`/`.avif`/`.woff2`/`.ktx2` return `404`):

- **Netlify (URL-preserving):** `netlify.toml` + `public/_redirects` (copied into `dist/`).
- **Vercel (URL-preserving):** `vercel.json` rewrites every non-asset, extension-free path to `/index.html`.
- **404-catch hosts (e.g. GitHub Pages):** `public/404.html` scopes its fallback to extension-free navigation requests and preserves the requested pathname via `?redirect=`. Assumes root hosting (`base: '/'`).

## Sub-path hosting

`npm run build` produces a root build (`base: '/'`). For sub-path hosting:

```bash
BASE_PATH=/my-subpath/ npm run build
```

Update Netlify/Vercel rewrite prefixes to match; 404-catch hosting is root-only.

## Runtime behavior the host must not break

- **Asset integrity:** Hosts must not mutate or re-encode `dist/assets/**` (transport compression such as gzip/brotli is fine).
- **CSP compatibility:** Bundled scripts/styles only, no `eval`, no `innerHTML`, no remote script fetches.
- **COOP/COEP:** Not required (no `SharedArrayBuffer` in the app).

## Local verification

```bash
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

## Release checklist

- [ ] `npm ci && npm run check` green from a fresh checkout
- [ ] `npm audit --audit-level=high` exits `0`
- [ ] `npm run e2e` green
- [ ] Host satisfies requirements 1–4 above
