# repository-integrity Specification

## Purpose
TBD - created by archiving change m12-repository-integrity. Update Purpose after archive.

## Requirements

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

### Requirement: Dependency policy matches manifests

Direct dependency version policy SHALL agree with `package.json`, `package-lock.json` and dependency documentation.

#### Scenario: Exact-pin policy is retained

- **GIVEN** the repository states that direct dependency versions are exact pins
- **WHEN** the direct manifest is inspected
- **THEN** covered dependencies SHALL NOT use `^` or `~` ranges
- **AND** a clean `npm ci` SHALL reproduce the lockfile without unintended upgrades.

### Requirement: Hosted browser CI has an explicit coverage contract

The hosted browser job SHALL describe and execute the same scope.

#### Scenario: Hosted job is a fallback suite

- **GIVEN** the workflow invokes the broad Playwright suite under fallback capability
- **WHEN** maintainers inspect the job name/comments/docs
- **THEN** they SHALL describe broad fallback-suite semantics and expected capability skips rather than calling it only a smoke test.

#### Scenario: Hosted job is intentionally smoke-only

- **GIVEN** project policy chooses smoke-only hosted coverage
- **WHEN** the workflow runs
- **THEN** it SHALL invoke an explicit smoke project/spec/tag
- **AND** documentation SHALL state which release/full-suite evidence remains outside that job.

### Requirement: Timing-sensitive browser assertions wait on behavior

Tests SHALL prefer observable postconditions over arbitrary sleeps when a deterministic state/event is available.

#### Scenario: Waveform cursor synchronization is delayed under load

- **GIVEN** the black-hole-merger waveform/cursor update completes asynchronously
- **WHEN** the browser test waits for synchronization
- **THEN** it SHALL poll/wait for the relevant bounded postcondition
- **AND** failure output SHALL identify the unmet condition
- **AND** the test SHALL NOT rely solely on increasing a fixed sleep duration.

### Requirement: Production benchmark harnesses are discoverable

Maintained benchmark harnesses for production destinations SHALL have consistent invocation paths or explicitly documented exceptions.

#### Scenario: Maintainer wants to benchmark a production destination

- **GIVEN** a maintained benchmark harness exists for that destination
- **WHEN** package scripts are inspected
- **THEN** a predictably named benchmark command SHALL expose it
- **AND** benchmark documentation SHALL not imply unavailable evidence.

### Requirement: Public capability/status claims match evidence

README and current-state claims SHALL describe the actually implemented/validated system rather than stale milestone state. A current completion claim SHALL identify the revision supported by its certification evidence. Corrections to immutable historical claims SHALL explicitly identify the superseded claim, the corrected claim and supporting evidence without rewriting archived records. Current evidence and provenance citations SHALL resolve to retained files or an explicitly identified historical revision. Validation totals SHALL identify their command, population and lifecycle stage, and SHALL NOT conflate active changes, baseline specifications and archived changes.

#### Scenario: A previously in-progress milestone is complete

- **GIVEN** durable test/performance evidence marks the milestone complete
- **WHEN** current user-facing status is read
- **THEN** it SHALL NOT still present that milestone as in progress.

#### Scenario: Timing source is described

- **GIVEN** a benchmark/performance statement references frame timing
- **WHEN** timing is CPU/rAF-derived rather than a GPU timestamp
- **THEN** it SHALL be labeled accordingly
- **AND** true GPU timestamp measurements SHALL be identified only where actually available.

#### Scenario: Scientific fidelity is described

- **GIVEN** a production phenomenon is labeled `DIRECT`, `DATA_DRIVEN` or `PROCEDURAL_SCIENTIFIC`
- **WHEN** the user-facing/scientific docs describe the feature
- **THEN** the label/claim SHALL match the implementation and validation evidence.

#### Scenario: An earlier checkpoint is mislabeled as final

- **GIVEN** a historical completion header names an earlier implementation checkpoint
- **AND** later implementation changes and certification evidence establish a different final certified revision
- **WHEN** the current completion record is read
- **THEN** it SHALL identify the final certified revision and its supporting task/certification record
- **AND** it SHALL distinguish the earlier checkpoint from final certification rather than inheriting the incorrect final label.

#### Scenario: A correction concerns an immutable archive

- **GIVEN** a reviewed error is in an archived record
- **WHEN** a correction is published
- **THEN** the archive SHALL remain unchanged
- **AND** a current, discoverable correction record SHALL identify the affected archived claim and the evidence-backed replacement
- **AND** current execution and certification guidance SHALL link that correction rather than repeat the erroneous claim as authoritative.

#### Scenario: An evidence file has moved to an archive

- **GIVEN** a retained task record, defect ledger or source-lock design moved during archiving
- **WHEN** a current document cites it as evidence
- **THEN** the citation SHALL resolve to the retained archive path or an explicitly identified historical revision
- **AND** an unqualified missing working-tree path SHALL NOT be presented as a live evidence location.

#### Scenario: Validation runs before and after archiving

- **GIVEN** archiving changes the set of active changes and may update baseline specifications
- **WHEN** validation results are recorded
- **THEN** each result SHALL identify the exact command and whether it was gathered before or after archiving
- **AND** change-only and spec-only totals SHALL describe their respective populations
- **AND** the aggregate total SHALL count only the items actually validated by that command, not every archived campaign.
