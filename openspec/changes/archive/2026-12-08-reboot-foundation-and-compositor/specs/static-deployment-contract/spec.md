## MODIFIED Requirements

### Requirement: The documented static-host contract SHALL be satisfiable from the repository
The repository's static-host fallback configurations (`public/_redirects`, `public/404.html`, `vercel.json`, `netlify.toml`) MUST serve `index.html` for client-side atlas routes while returning `404` for missing static asset classes including `.webp`, `.avif`, `.woff2`, and `.ktx2`.

#### Scenario: A deep link on a static host
- **GIVEN** a static host configured with `public/_redirects` or `vercel.json`
- **WHEN** a client directly requests `/atlas/obsidian-rift`
- **THEN** the host MUST serve `index.html` with `200` status while preserving the requested URL

#### Scenario: Browser history works on a static host
- **GIVEN** a visitor navigates across `astral-chart`, `obsidian-rift`, and `eventide-maw`
- **WHEN** the visitor presses browser Back and reloads
- **THEN** the SPA fallback MUST serve `index.html` and restore the active destination cleanly

#### Scenario: A missing asset is still a not-found
- **GIVEN** a static host configured with `public/_redirects` or `vercel.json`
- **WHEN** a client requests a nonexistent `/assets/scenes/missing.webp`, `/assets/fonts/missing.woff2`, or `/assets/missing.js`
- **THEN** the host MUST return a `404` status and MUST NOT return `index.html`

#### Scenario: Caching headers
- **GIVEN** a built static bundle in `dist/`
- **WHEN** deployed according to `docs/DEPLOYMENT.md`
- **THEN** hashed assets remain safely immutable while `index.html` uses `no-cache` / revalidation

#### Scenario: Repository-root configuration is not published as an asset
- **GIVEN** `netlify.toml` and `vercel.json` reside at the repository root
- **WHEN** `npm run build` produces `dist/`
- **THEN** neither root host configuration file MUST be copied into `dist/`

### Requirement: Sub-path hosting SHALL be an explicit, supported position
Both build-time asset URLs (`BASE_PATH` / `import.meta.env.BASE_URL`) and runtime atlas route parsing/building (`src/navigation/routes.ts`) MUST operate cleanly under a non-root base path, and `public/404.html` MUST preserve the requested route path when redirecting on 404-catch hosts.

#### Scenario: Sub-path build
- **GIVEN** the application is built with `BASE_PATH=/cosmic-atlas/`
- **WHEN** a user navigates to `/cosmic-atlas/atlas/obsidian-rift`
- **THEN** the router MUST strip the base path, resolve `obsidian-rift`, and write history URLs prefixed with `/cosmic-atlas/atlas/`

#### Scenario: Root-path build
- **GIVEN** the application is built with default root `BASE_PATH=/`
- **WHEN** a user navigates to `/atlas/eventide-maw`
- **THEN** the router MUST resolve `eventide-maw` at root scope cleanly

#### Scenario: The assumption is documented
- **GIVEN** `docs/DEPLOYMENT.md`
- **WHEN** a maintainer reviews sub-path hosting guidance
- **THEN** the root vs. sub-path contract and `404.html` redirect behavior MUST be documented explicitly

### Requirement: Dependency vulnerabilities SHALL be gated
The repository lockfile MUST have zero High or Critical advisories under `npm audit --audit-level=high`, including remediation of baseline finding F-01 (`cross-spawn`).

#### Scenario: A high-severity advisory is present
- **GIVEN** a lockfile containing a High or Critical advisory
- **WHEN** `npm audit --audit-level=high` runs
- **THEN** the gate MUST exit non-zero

#### Scenario: Only lower-severity advisories are present
- **GIVEN** a lockfile with zero High or Critical advisories
- **WHEN** `npm audit --audit-level=high` runs
- **THEN** the gate MUST exit `0`

#### Scenario: A runtime dependency advisory
- **GIVEN** Cosmic Atlas targets zero runtime npm dependencies after cutover
- **WHEN** dependency review runs on a PR
- **THEN** zero vulnerable runtime dependencies MUST be introduced

#### Scenario: An accepted exception
- **GIVEN** an upstream advisory with no fix available
- **WHEN** a temporary exception is needed
- **THEN** it MUST be explicitly documented with rationale and expiry rather than silently ignored

#### Scenario: Reviews report new advisories
- **GIVEN** a pull request modifying `package.json` or `package-lock.json`
- **WHEN** the hosted `dependency-review` job executes
- **THEN** new runtime vulnerabilities MUST fail the check
