## REMOVED Requirements

### Requirement: The offline scientific toolchain SHALL be pinned and SHALL fail informatively
**Reason**: Offline Python SXS BBH and Toomre & Toomre 1972 GC1 scientific pipelines (`tools/cosmic-data/`) are retired under Owner Charter Decisions 2 & 3.
**Migration**: Remove `tools/cosmic-data/` and the hosted CI Python GC1 job step.

### Requirement: Generated scientific artifacts SHALL match their declared parameters
**Reason**: Precomputed Schwarzschild LUTs (`public/luts/`) and scientific `.bin` datasets (`public/data/`) are retired.
**Migration**: Replaced by `public/assets/manifest.json` SHA-256 verification in `cosmic-atlas-asset-pipeline`.
