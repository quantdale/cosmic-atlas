# START HERE

Cosmic Atlas is a zero-runtime-dependency 2.5D illustrated space atlas (WebGL2 + Canvas 2D fallback, 10 handcrafted scenes).

The retired v1 relativistic black-hole simulator is preserved at Git tag `archive/v1-relativistic-simulator-d699e11`. Do not restart historical v1 campaigns (M0–M12, CA9, `whole-atlas-performance-optimization`, or `docs/MASTER_PLAN.md`).

## Before editing

1. Check `git status --short` and `git rev-parse HEAD`.
2. Read `AGENTS.md` (authoritative philosophy and safeguards) and the newest section of `.agent/STATE.md`.
3. For production integration or hardening, consult `.agent/QUALITY_GATES.md` and any assigned `openspec/changes/<change>/` folder.

## Verification gate (Production Integration & Hardening)

Run before merging to `main` or releasing (not required to block isolated creative exploration):

```bash
npm ci
npm run check
npm audit --audit-level=high
npm run e2e
```

## Non-negotiable rules

- Zero runtime npm dependencies; keep initial production JS bundle `<= 50 KB` gzipped.
- Zero `innerHTML`; zero unconditional global test hooks in `npm run build`.
- Never silently drop Canvas 2D fallback or context-loss recovery.
- Never allow unbounded texture/VRAM growth across scene transitions.
- Never mark an environment-deferred gate PASS.
