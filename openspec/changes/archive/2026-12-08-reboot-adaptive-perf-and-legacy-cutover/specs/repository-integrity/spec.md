## MODIFIED Requirements

### Requirement: Active executor instructions are unambiguous
Repository governance files (`AGENTS.md`, `openspec/project.md`, `.agent/QUALITY_GATES.md`) MUST accurately describe the 2.5D Cosmic Atlas architecture, zero-dependency WebGL2 + Canvas 2D stack, and active verification commands without contradicting the reboot charter.

#### Scenario: Fresh autonomous agent starts from repository root
- **GIVEN** the completed legacy cutover
- **WHEN** a fresh agent reads `AGENTS.md`, `.agent/START_HERE.md`, and `openspec/project.md`
- **THEN** they MUST agree on the 2.5D Cosmic Atlas architecture and MUST NOT instruct agents to maintain retired GR physics or `three/webgpu` shaders

#### Scenario: A follow-up proposal changes the inventory
- **GIVEN** a new OpenSpec change is added or archived
- **WHEN** `openspec validate --all --strict` and `npm run check:status-honesty` run
- **THEN** status headers and task counts MUST stay synchronized

#### Scenario: A completed change is waiting to be archived
- **GIVEN** all tasks in a change's `tasks.md` are checked with evidence
- **WHEN** the change is synced and archived
- **THEN** `openspec validate --archived --strict` MUST pass

#### Scenario: The assigned correction is complete
- **GIVEN** the reboot cutover tasks are complete
- **WHEN** `.agent/STATE.md` is updated
- **THEN** it MUST record exact verification evidence and the next truthful state

## REMOVED Requirements

### Requirement: Integrity hardening does not change scientific rendering accidentally
**Reason**: Scientific 3D rendering is retired under Owner Charter Decisions 2 & 3.
**Migration**: Superseded by 2.5D visual craft and asset-manifest verification gates.
