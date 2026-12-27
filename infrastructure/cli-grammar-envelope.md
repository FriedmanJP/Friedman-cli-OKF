---
type: Feature
title: "CLI Invocation Grammar, Shadowing Aliases, Envelope v2 Contract, and RFC 6902 Self-Healing"
description: "Long-only kebab-case CLI invocation grammar, 6 positional shorthands, 13 shadowed globals with 7 collision-free aliases, Draft 2020-12 Envelope v2 wire format, exit codes 0-6 plus 130, 179 error codes, RFC 6902 self-healing, FRDC_DATA_ROOT confinement, and top-16 agent footguns."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/docs/src/agent-contract.md
tags: [infrastructure, cli, grammar, envelope-v2, rfc6902, error-codes, footguns, confinement]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:44:00Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
sources:
  - id: docs-contract
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/docs/src/agent-contract.md
    title: "Friedman-cli Agent Contract"
  - id: docs-quickref
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/docs/src/quickref.md
    title: "Friedman-cli Agent Quickref"
  - id: docs-footguns
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/docs/src/footguns-and-recovery.md
    title: "Friedman-cli Footguns and Recovery"
  - id: docs-errors
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/docs/src/reference/errors-and-env.md
    title: "Friedman-cli Error Codes and Environment Variables"
  - id: schema-envelope
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/schema/envelope-v2.json
    title: "Friedman-cli Envelope v2 JSON Schema"
  - id: src-parser
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/cli/parser.jl
    title: "Friedman-cli CLI parser source"
  - id: src-envelope
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/output/envelope.jl
    title: "Friedman-cli Envelope v2 renderer source"
  - id: src-errors
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/output/errors.jl
    title: "Friedman-cli error taxonomy and mapping source"
  - id: src-spill
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/output/spill.jl
    title: "Friedman-cli auto-spill writer source"
  - id: src-cli-types
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/cli/types.jl
    title: "Friedman-cli CLI flag, JSON-array, and FRDC_FORMAT helpers"
  - id: src-bounds
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/registry/bounds.jl
    title: "Friedman-cli schema bounds and synonym patch source"
  - id: c-thin
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/packaging/thin_wrapper/frdc_thin.c
    title: "C99 thin wrapper CLI fastpath and prefix diagnostics"
---

This concept defines the cross-cutting CLI contract and wire protocol shared by all 461 `frdc` operations rather than a leaf operation.[^docs-contract] Every command follows a long-only `--kebab-case` grammar, emits one Draft 2020-12 Envelope v2 JSON object on stdout under `--format json` (overridable via `FRDC_FORMAT`), writes logs exclusively to stderr, and encodes failures using exit codes `0..6` (plus C99 `SIGINT` `130`), 179 canonical error codes, and RFC 6902 `suggested_patch` objects.[^docs-contract][^schema-envelope][^docs-errors][^src-cli-types]

# Invocation grammar and shadowing rules

Commands follow the positional layout `frdc [leading-global-flags] <op-path> [op-flags | --params '{...}'|@file|-] [trailing-global-flags]`, where `<op-path>` accepts `1` to `3` space-separated tokens (`estimate multivariate var`) or a canonical dot-ID (`estimate.multivariate.var`).[^docs-contract][^src-parser]

- **Long-only flags**: Flags match `^--[a-z][a-z0-9-]+$` (`--flag val` or `--flag=val`). Single-letter short flags (`-f`, `-v`, `-h`) fail immediately with `usage/short-flag-unsupported` (exit `2`, with `-h` specifically guiding callers to `frdc [<command>] --help --out-format text` and `schema_ref = "frdc://docs/quickref"`), while negative numeric literals (`-1`, `-.25`) parse as values. Booleans accept `--flag`, `--flag=true|false`, or `--no-<flag>`, and arrays accept CSV (`a,b`), repeated flags, ranges (`a:b`, `a:step:b`), or bracketed JSON arrays (`--theta "[0.1,-0.05]"` parsed via JSON before CSV fallback; malformed bracketed JSON raises `usage/invalid-type`).[^docs-contract][^src-cli-types]
- **Zero-spawn incomplete-prefix diagnostics**: In `bin/frdc`, incomplete command prefixes such as `frdc estimate` resolve directly against `FRDCACHE v3` with zero Julia spawn, returning `usage/unknown-command` (exit `2`), listing available subcommands (up to 20 inline, plus `--help --out-format text`), and emitting a `/op` replace patch when exactly one subcommand matches.[^c-thin]
- **6 positional shorthands only**: Only `run <spec>`, `schema [<pillar>|<op-tokens>]`, `job status <job_id>`, `job result <job_id>`, `job cancel <job_id>`, and `job wait <job_id1> [<job_id2>...]` accept positional arguments; any other positional fails with `usage/unexpected-positional` (exit `2`).[^docs-contract]
- **`--params` conflict rule**: Accepts inline JSON, `@file.json` (resolved relative to caller CWD and confined by `FRDC_DATA_ROOT`), or stdin `-`. Passing the same key in both `--params` and a CLI flag raises `usage/conflicting-options` (exit `2`) with an RFC 6902 `remove` patch targeting `/params/<key>`. Schemas enforce Draft 2020-12 `additionalProperties: false` and numeric bounds (`usage/out-of-range`) across 12 types (`string`, `int`, `float`, `bool`, `symbol`, `handle`, `handle_or_json`, `path`, `json`, `array_string`, `array_float`, `array_int`).[^docs-contract]
- **13 shadowed global flags and 7 aliases**: Trailing flags after `<op-path>` bind to the operation, shadowing 13 globals: `--vars` (31 ops), `--horizons` (27 ops), `--view` (4 ops), `--seed` (2 ops), `--shocks` (2 ops), `--agent-id` (2 ops), `--max-rows` (2 ops), `--format` (`report.refs`), `--conditions` (`forecast.conditional`), and `--params`/`--save`/`--budget-wall-ms`/`--budget-ram-mb` (`job.submit`). Place colliding globals before `<op-path>` or use the 7 collision-free aliases anywhere: `--out-format`, `--slice-horizons`, `--slice-shocks`, `--slice-vars`, `--slice-view`, `--slice-max-rows`, and `--caller-agent-id`.[^docs-contract][^src-parser]

## Global flags (26 + 7 aliases) and meta flags (4)

| Group | Flags and Defaults |
|---|---|
| Output & slicing | `--format`/`--out-format` (`json\|ndjson\|csv\|text\|latex\|html`, default `json` or `FRDC_FORMAT` env var; root `--help` lists enum choices for `--out-format`, `--detail`, `--table-layout`, `--precision`, and `--plot-theme`); `--table-layout` (`columnar\|rows`, `columnar`); `--detail` (`full\|summary`, `full`); `--view`/`--slice-view`; `--select` (pair with `--view` on multi-table outputs); `--horizons`/`--slice-horizons`; `--shocks`/`--slice-shocks`; `--vars`/`--slice-vars`; `--max-rows`/`--slice-max-rows`; `--precision` (`exact` or `0..16`, `exact`); `--max-output-bytes` (CLI unlimited, MCP `65536`, `0` disables) |
| Storage, plot & seed | `--save <file.jld2\|ws.jld2#key>`; `--save-plot <out.svg\|png\|pdf\|html>`; `--plot-theme` (`default\|dark`, `default`); `--seed <u64>` (`42`); `--params '{...}'\|@file\|-`; `--log-level` (`debug\|info\|warn\|error`, `warn`, stderr only) |
| Async, agent & budget | `--agent-id`/`--caller-agent-id` (`default`); `--async` (`false`); `--async-fallback` (`false`) + `--wait-ms <ms>`; `--budget-wall-ms <ms>`; `--budget-ram-mb <MiB>` |
| Runtime & safety | `--no-daemon` (`false`); `--no-overwatch` (**C99 binary only**; sets `FRDC_OVERWATCH=0`); `--unsafe-allow-heavy` (`false`) |
| Meta flags | `--version` (`< 1 ms`, C99 zero-Julia) and `--help` (`< 10 ms`, `FRDCACHE v3`); `--warranty` and `--conditions` (invoke Julia; `--conditions` shadowed by `forecast.conditional`) |

# Envelope v2, non-finite sentinels, and spill protocol

Under `--format json`, stdout emits one object conforming to `schema/envelope-v2.json` with `schema_version: 2`, `mode` (`"single"` or `"dag"`), `status` (`"ok"`, `"partial"`, or `"error"`), `op`, `meta` (`cli_version`, `mems_version`, `julia_version`, `request_id`, `elapsed_ms`, `seed`, `table_layout`, `detail`, `wire_precision`, `repro_manifest`), `tables`, `reports`, `artifacts`, `nodes` (`null` in single mode), `warnings`, and `error`.[^schema-envelope][^src-envelope]

- **Columnar default and non-finite floats**: Tables default to `columns: {"col": [...]}` with typed `schema` (`float64`, `int64`, `bool`, `string`, `date`, `any`). IEEE non-finite floats serialize as strings `"NaN"`, `"Inf"`, and `"-Inf"` (distinguished from `null` for `missing`/`nothing`), while `-0.0` normalizes to `0.0`.[^docs-contract][^src-envelope]
- **Other wire formats**: `ndjson` streams rows (adding `"_table"` when multi-table); `csv` emits RFC-4180 for one table (multi-table envelopes require `--view` or fail with `usage/ambiguous-view`); `text`, `latex`, and `html` emit `reports[fmt]` from `MacroEconometricModels.report()` or fallback TSV. Optional `FRDC_FORMAT` (`json|ndjson|csv|text|latex|html`) overrides the default format when no CLI format flag is supplied; invalid values fail with `usage/invalid-choice` (exit `2`).[^docs-contract][^src-cli-types][^c-thin]
- **Auto-spill (`--max-output-bytes`)**: Active on `json` responses when `> 0`. Oversized payloads atomically write `.frdc-spill/<agent>/spill_<pid>_<ns>_<seq>.jld2` (serializable handles or table-only fallback archives readable via `handle.info`/`handle.keys`/`handle.show`/`data.export`), append `ArtifactPayload(kind="spill")` with SHA-256 and byte size, and progressively narrow inline rows `(100, 50, 20, 10, 5, 3)` down to `spill_summary` or `[]`.[^docs-contract][^src-spill]

# Exit codes, 179 error codes, and RFC 6902 self-healing

`frdc` uses strictly exit codes `0..6` plus C99 `130` (there is no exit code `7`).[^docs-errors][^src-errors]

| Exit | Namespace | Count | Scope |
|---|---|---|---|
| `0` | — | — | Success (`status = "ok"`) or `--async` accepted (`sweep` still requires checking `tables[0].columns.status`) |
| `1` | `internal/*` | `2` | `internal/arena-refcount`, `internal/unexpected` |
| `2` | `usage/*` | `81` | Syntax, short flags, invalid params/bounds/choices/`usage/invalid-solver-option`, pillar/path denial, DAG/DSL sandbox, resource guardrails |
| `3` | `data/*` | `31` | Missing file, non-`.jld2`, bundle mismatch, non-serializable types, `DataValidationError`, `SerializationError` |
| `4` | `spec/*` | `19` | `SpecificationError`, dimension mismatch, wrong handle type, unplottable object |
| `5` | `model/*` | `7` | `ConvergenceError`, `IdentificationError`, `SingularSystemError`, `DSGESolveError`, `StochasticSingularityError`, `model/domain`, `model/macro-error` |
| `6` | `env/*` | `39` | Missing optional deps, SQLite errors, Overwatch/IPC/queue/quota/RSS/OOM/budget errors, `env/daemon-already-running`, `env/cancelled`, `env/distributed-unsupported` |
| `130` | — | — | C99 `SIGINT`/signal termination (Envelope v2 `env/cancelled` uses exit `6`) |

All 8 upstream `MacroModelError` subtypes map 1-to-1 inside `src/output/errors.jl`: `DataValidationError` (`data/validation`, exit `3`), `SerializationError` (`data/serialization`, exit `3`), `SpecificationError` (`spec/invalid`, exit `4`, retryable with tailored hints for `@parameters`/`@observe` comma tuple-assignment and `E_expect`), `ConvergenceError` (`model/convergence`, exit `5`, retryable with RFC 6902 `"add"` patch raising `max_iter` to `2000` floor when `<= 1000` or `2x` on `structural.solve` via `/params/solver_opts/max_iter` and on ops declaring `:max_iter` via `/params/max_iter`), `IdentificationError` (`model/identification`, exit `5`, retryable), `SingularSystemError` (`model/singular`, exit `5`, retryable), `DSGESolveError` (`model/dsge-solve`, exit `5`, retryable with `--allow-indeterminate` guidance when non-determinate), and `StochasticSingularityError` (`model/stochastic-singularity`, exit `5`, non-retryable). Incompatible `MEM.solve` `MethodError` also maps to `spec/invalid` (exit `4`, `field = "solver"`).[^docs-contract][^src-errors]

`error` carries `{code, exit_code, retryable, message, mems_exception?, field?, expected?, got?, fix_hint?, suggested_patch?, schema_ref}`.[^docs-contract] Every error always populates canonical `schema_ref` as `"frdc://schema/<op_id>"` for registered operations or `"frdc://docs/quickref"` when no specific op applies.[^src-errors] On unknown-parameter errors, `src/registry/bounds.jl` emits cross-pillar flag-synonym `suggested_patch` (`remove` + compatible `add`) pairs for `depvar <-> outcome`, `horizons <-> horizon`, `format <-> backend` (each also trying `export_format`), and `handles -> left|handle1` ahead of Levenshtein matching.[^src-bounds] When `retryable == true`, apply `suggested_patch` (`add`/`remove`/`replace` on `/params/...` or `/op` for virtual-ID aliases) or dereference `schema_ref`, then retry at most twice; if `retryable == false`, surface `code`, `field`, and `fix_hint` without blind retries.[^docs-footguns]

# Path confinement (`FRDC_DATA_ROOT`) and top-16 footguns

Setting `FRDC_DATA_ROOT` confines every read, `--params @file` (relative to caller CWD), `--save`, `--save-plot`, DAG checkpoint, spill archive, and export via `realpath` on the deepest existing ancestor; escapes fail with `usage/path-denied` (exit `2`).[^docs-contract]

1. Global flag shadowing (13 flags) and 0-based IRF indexing (`0..H-1` on `VAR`/`SVAR`/`BVAR`/`MF-VAR`/`FAVAR`/`VECM`/`PVAR`/`data.truth` vs `0..H` on `LP`); cross-section/panel regressions require `--depvar`.[^docs-footguns][^docs-quickref]
2. `:array_string` rejects JSON integers (`["1"]`, never `[1]`).[^docs-footguns]
3. Presets use ASCII kwargs (`rho`), while custom `@model` DSL allows Unicode (`ρ`).[^docs-footguns]
4. `E_expect(...)` is JSON-only (`𝔼[...]` in `.jl` DSL); the 8 SAM blocks are bare top-level calls, never `Presets.*`.[^docs-footguns]
5. Built-in datasets require `:` on `--data`/`--handle` (`:denmark`); bare names work only on `data.example --dataset`.[^docs-footguns]
6. Never mix single-object `.jld2` files and keyed `ws.jld2#key` bundles (`data/not-a-bundle` / `data/bundle-key-required`).[^docs-footguns]
7. Non-serializable types (`CompiledEconomy`, `PlotOutput`) fail `--save` with `data/not-serializable`, and `identify.cholesky`/`identify.long-run` return `Q` rotation tables rather than `SVARModel` handles (`LeontiefModel` and `GhoshModel` are JLD2 v2-serializable in `MEM v2.2.2`).[^docs-footguns]
8. Pair `--view <name> --select <cols>` on multi-table outputs; check `plot --describe` before passing `--var-labels`.[^docs-footguns]
9. Structural handle classes (`Economy`, `EstimationProblem`, `BayesianDSGE`, solution handles) are not interchangeable (`spec/wrong-handle-type`).[^docs-footguns]
10. Estimator option traps: `hmc`/`nuts` take `burnin`, `smc` takes `n_smc`, `smc2` takes `n_smc`+`n_particles`, `dsge-var` takes `n_particles`, `tpf` requires `--measurement-error`.[^docs-footguns]
11. Run `structural.estimate --scout` before full SMC/MCMC.[^docs-footguns]
12. `--parallel distributed` enforces a `>= 32 GiB` host RAM gate (or `FRDC_WORKER_MEM_BUDGET_MB >= 750*N`).[^docs-footguns]
13. Prefer `frdc run` DAGs and `frdc sweep` over sequential shell loops (`--save-bundle` disables `--shard broker`).[^docs-footguns]
14. Respect `FRDC_DATA_ROOT` and MCP `64 KiB` auto-spill.[^docs-footguns]
15. Never guess op IDs or short flags (`estimate.regression.reg`, `forecast.run`, `test.pesaran-cips`); keep Overwatch active for `job.*`.[^docs-footguns]
16. `frdc sweep` exits `0` even when 100% of grid points error—always check 0-based `tables[0].columns.status` and `warnings[]`.[^docs-footguns]

# Examples

```bash
# Put colliding global flags BEFORE the op, or use collision-free aliases anywhere
frdc --horizons 0,1,4,8,12 irf --handle ws.jld2#var2 --horizons 20 --method cholesky
frdc report refs --key johansen --format bibtex --out-format text

# Inline --params JSON and stdin streaming
frdc estimate.multivariate.var --params '{"data":":denmark","cols":["LRM","LRY"],"lags":2}'
cat params.json | frdc estimate.regression.reg --params -
```

# See also

* [Zero-Boot FRDCACHE v3 Schema Discovery, SQLite+FTS5 Concept Search, and Offline Agent Skills](discovery-sqlite-skills.md) - On-demand schema lookup for `error.schema_ref`.
* [Pure JLD2 v2 Single and Bundle Handles, SHA-256 ReproManifests, and Replication Script Export](handles-reproducibility.md) - Single vs bundle `.jld2` contract and spill archive inspection.
* [Parallel DAG v2 Arena Orchestrator and Cartesian, Zip, or Shifted-Halton Parameter Sweeps](dag-sweeps.md) - DAG v2 `mode = "dag"` envelopes and `sweep` exit-0 trap.
* [Model Context Protocol (MCP) Zero-Julia C99 Proxy, Topologies, Resources, and 64 KiB Auto-Spill](mcp-server.md) - Default `65536`-byte MCP auto-spill and `frdc://schema/{op_id}` resources.

[^docs-contract]: Friedman-cli Agent Contract
[^docs-quickref]: Friedman-cli Agent Quickref
[^docs-footguns]: Friedman-cli Footguns and Recovery
[^docs-errors]: Friedman-cli Error Codes and Environment Variables
[^schema-envelope]: Friedman-cli Envelope v2 JSON Schema
[^src-parser]: Friedman-cli CLI parser source
[^src-envelope]: Friedman-cli Envelope v2 renderer source
[^src-errors]: Friedman-cli error taxonomy and mapping source
[^src-spill]: Friedman-cli auto-spill writer source
[^src-cli-types]: Friedman-cli CLI flag, JSON-array, and FRDC_FORMAT helpers
[^src-bounds]: Friedman-cli schema bounds and synonym patch source
[^c-thin]: C99 thin wrapper CLI fastpath and prefix diagnostics
