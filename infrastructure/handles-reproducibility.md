---
type: Feature
title: "Pure JLD2 v2 Single and Bundle Handles, SHA-256 ReproManifests, and Replication Script Export"
description: "Atomic single-object and keyed-bundle JLD2 v2 handle operations covering O(1) header inspection, bundle key listing, tabular summaries, scalar metric comparison, SHA-256 provenance extraction and diffing, disk integrity verification, and Julia script export."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/storage/jld2_store.jl
tags: [infrastructure, core, handles, jld2, bundles, repro-manifest, sha256, reproducibility]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:05:00Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
sources:
  - id: src-core-handle
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/core_handle.jl
    title: "Friedman-cli handle op handlers source"
  - id: src-handle-compare
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/handle_compare.jl
    title: "Friedman-cli handle.compare handler source"
  - id: src-jld2-store
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/storage/jld2_store.jl
    title: "Friedman-cli JLD2 v2 persistence store source"
  - id: src-repro
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/storage/repro.jl
    title: "Friedman-cli ReproManifest helper source"
  - id: src-file-locks
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/storage/file_locks.jl
    title: "Friedman-cli striped RWLock and OS sidecar lock source"
  - id: src-bundle-batch
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/storage/bundle_batch.jl
    title: "Friedman-cli atomic batch bundle writer source"
  - id: docs-contract
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/docs/src/agent-contract.md
    title: "Friedman-cli Agent Contract"
---

This concept documents all 8 operations of the `core` pillar (`0x0001`), providing atomic pure JLD2 v2 handle inspection, comparison, provenance auditing, and replication script generation.[^src-core-handle][^src-handle-compare][^docs-contract]

# JLD2 v2 storage and locking contract

All persisted handles use `MacroEconometricModels.jl` pure JLD2 v2 (`format_version = 2`, SHA-256 payload digest, embedded `ReproManifest`); non-`.jld2` paths fail with `data/unsupported-format` (exit `3`).[^src-jld2-store][^docs-contract]

- **Single vs bundle separation**: Single-object files (`model.jld2`) reject `#key` (`data/not-a-bundle`), whereas keyed workspace bundles (`ws.jld2#key`, key regex `^[A-Za-z0-9_.-/]+$` without `..`) require `#key` (`data/bundle-key-required`).[^docs-contract]
- **Zero-race atomic I/O**: Writes stage to sibling temporary files and commit via atomic `rename(2)` / `MoveFileExW` under a 256-stripe writer-preferring `_StripeRWLock` and cross-process OS sidecar locks (`flock` / `LockFileEx`), with race-free stale `.lock` pruning (`>= 3600 s` old, throttled every `300 s`, non-blocking exclusive `flock` or zero-share delete-on-close probe) and single-lock batch updates via `save_bundle_batch!`.[^src-file-locks][^src-bundle-batch][^src-jld2-store]
- **Serializable vs non-serializable types (`469` registered)**: `MacroEconometricModels.jl` `v2.2.2` registers **469** JLD2 v2-serializable types including `LeontiefModel` and `GhoshModel`. `CompiledEconomy`, `PlotOutput`, `PartitionedLikelihood`, solver/estimator/filter configs, sub-block primitives, and raw matrices/tuples/`NamedTuple`s (such as `identify.cholesky`/`identify.long-run` `Q` rotation tables) fail `--save` with `data/not-serializable` (exit `3`); persist parent `Economy`, use `estimate.multivariate.svar` for persisted `SVARModel` handles, or keep intermediates in DAG `$step_id`.[^docs-contract][^src-jld2-store]
- **Sysimage `repro_manifest` & script normalization**: `src/storage/repro.jl` normalizes empty or `"unknown"` `package_version` fields to `MEMS_VERSION` (`2.2.2`) and `"unknown"` `blas_config` fields to the live `LinearAlgebra.BLAS.lbt_get_config()` / `get_config()` string in both `manifest_to_dict` and `export_julia_script`, formatting absent seeds as `seed=none (deterministic)`.[^src-repro]

# Operations (`core` pillar, 8 ops)

| Operation | CLI Command | `upstream_fn` | Parameters & Notes | Behavior |
|---|---|---|---|---|
| `handle.info` | `frdc handle info` | `model_info` | `--handle*` (`handle`) | Inspects JLD2 v2 header metadata (`format_version`, `type`, `payload_sha256`, plus `CrossSectionData` obs-label/weight counts) in $O(1)$ without deserializing arrays. |
| `handle.keys` | `frdc handle keys` | `list_bundle_keys` | `--handle*` (`path`) | Lists sorted entry keys stored inside a keyed JLD2 v2 workspace bundle (or single handle). |
| `handle.show` | `frdc handle show` | `null` | `--handle*` (`handle`), `--view` (`string`), `--verify-integrity` (`bool = true`), `supports_plot = true` | Loads a handle (or spill archive) and emits its structured tabular summary or named view (`--view parameters` on structural presets). |
| `handle.compare` | `frdc handle compare` | `null` | `--handles*` (`array_string`), `--metrics` (`array_string`), `--view` (`string`) | Loads two or more handles via cache and compares scalar fit metrics (`loglik`, `aic`, `bic`, `hqic`, `nobs`, `effective_nobs`, `nvars`, `nlags`, `r2`, `adj_r2`, plus `EconomySteadyState` residual/convergence and data summary stats) in one table. |
| `handle.manifest` | `frdc handle manifest` | `manifest` | `--handle*` (`handle`) | Extracts the embedded `ReproManifest` provenance metadata (or reports `has_manifest = false` if absent, including `SpillArchive`). |
| `handle.diff-manifests` | `frdc handle diff-manifests` | `diff_manifests` | `--left*` (`handle`), `--right*` (`handle`), `--include-timestamp` (`bool = false`) | Compares `ReproManifest` (or header metadata fallback) between two handles and lists differing keys.[^src-repro] |
| `handle.reproduce` | `frdc handle reproduce` | `load_model` | `--handle*` (`handle`) | Bypasses cache (`cache = nothing`) to reload from disk with `verify_integrity = true`, confirming `format_version == 2` and SHA-256 payload integrity (`verified`, `type`, `sha256`). Does not re-execute the estimator. |
| `handle.export-script` | `frdc handle export-script` | `repro_script` | `--handle*` (`handle`), `--out` (`path`) | Generates a standalone Julia reproduction script from handle metadata and optional manifest; when `--out` is set, writes atomically with `FRDC_DATA_ROOT` confinement and returns `ArtifactPayload(kind="export")`.[^src-repro] |

Note the exact contract of `handle.reproduce`: its handler delegates to `load_handle(...; verify_integrity = true, cache = nothing)` (`upstream_fn = load_model`), verifying the JLD2 v2 archive checksum on disk rather than re-running estimation via `MEM.reproduce`.[^src-core-handle]

# Examples

```bash
# Inspect bundle keys, header metadata, and on-disk SHA-256 integrity
frdc handle keys --handle ws.jld2
frdc handle info --handle ws.jld2#var2
frdc handle reproduce --handle ws.jld2#var2

# Compare two models and export a standalone replication script
frdc handle compare --handles ws.jld2#var2,ws.jld2#var4 --metrics aic,bic,hqic,loglik
frdc handle diff-manifests --left ws.jld2#var2 --right ws.jld2#var4
frdc handle export-script --handle ws.jld2#var2 --out replicate_var2.jl
```

# See also

* [CLI Invocation Grammar, Shadowing Aliases, Envelope v2 Contract, and RFC 6902 Self-Healing](cli-grammar-envelope.md) - Single vs bundle rules and spill archive reading.
* [Tri-Backend Publication Tables, AEA/BibTeX Citations, and Headless 348-Type SVG/PNG/PDF/HTML Plotting](reporting-plotting.md) - Render formatted tables (`report --repro`) and plots from any persisted handle.

[^src-core-handle]: Friedman-cli handle op handlers source
[^src-handle-compare]: Friedman-cli handle.compare handler source
[^src-jld2-store]: Friedman-cli JLD2 v2 persistence store source
[^src-repro]: Friedman-cli ReproManifest helper source
[^src-file-locks]: Friedman-cli striped RWLock and OS sidecar lock source
[^src-bundle-batch]: Friedman-cli atomic batch bundle writer source
[^docs-contract]: Friedman-cli Agent Contract
