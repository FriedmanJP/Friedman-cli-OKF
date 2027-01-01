---
type: Feature
title: "CLI Invocation Grammar, Shadowing Aliases, Envelope v2 Contract, and RFC 6902 Self-Healing"
description: "Long-only kebab-case CLI invocation grammar, 6 positional shorthands, 13 shadowed globals with 7 collision-free aliases, Draft 2020-12 Envelope v2 wire format, exit codes 0-6 plus 130, 183 error codes, RFC 6902 self-healing, FRDC_DATA_ROOT confinement, and top-16 agent footguns."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/agent-contract.md
tags: [infrastructure, cli, grammar, envelope-v2, rfc6902, error-codes, footguns, confinement]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:31Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:20Z", method: "machine-confirmed" }
sources:
  - id: docs-contract
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/agent-contract.md
    title: "Friedman-cli Agent Contract"
  - id: docs-quickref
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/quickref.md
    title: "Friedman-cli Agent Quickref"
  - id: docs-footguns
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/footguns-and-recovery.md
    title: "Friedman-cli Footguns and Recovery"
  - id: docs-errors
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/errors-and-env.md
    title: "Friedman-cli Error Codes and Environment Variables"
  - id: schema-envelope
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/schema/envelope-v2.json
    title: "Friedman-cli Envelope v2 JSON Schema"
  - id: src-parser
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/cli/parser.jl
    title: "Friedman-cli CLI parser source"
  - id: src-envelope
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/envelope.jl
    title: "Friedman-cli Envelope v2 renderer source"
  - id: src-errors
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/errors.jl
    title: "Friedman-cli error taxonomy and mapping source"
  - id: src-error-policy
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/error_policy.jl
    title: "Friedman-cli canonical 1-to-1 error policy source"
  - id: src-context
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/engine/context.jl
    title: "Friedman-cli ExecutionContext and warning capture source"
  - id: src-test-meta
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/test_meta.jl
    title: "Friedman-cli hypothesis-test metadata extractor source"
  - id: src-spill
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/spill.jl
    title: "Friedman-cli auto-spill writer source"
  - id: src-cli-types
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/cli/types.jl
    title: "Friedman-cli CLI flag, JSON-array, and FRDC_FORMAT helpers"
  - id: src-bounds
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/registry/bounds.jl
    title: "Friedman-cli schema bounds and synonym patch source"
  - id: c-thin
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/packaging/thin_wrapper/frdc_thin.c
    title: "C99 thin wrapper CLI fastpath and prefix diagnostics"
---

This concept defines the cross-cutting CLI contract and wire protocol shared by all 461 `frdc` operations rather than a leaf operation.[^docs-contract] Every command follows a long-only `--kebab-case` grammar, emits one Draft 2020-12 Envelope v2 JSON object on stdout under `--format json` (overridable via `FRDC_FORMAT`), routes task-scoped `@warn` messages into `warnings[]`, and encodes failures using exit codes `0..6` (plus C99 `SIGINT` `130`), 183 canonical error codes, strict 1-to-1 `retryable`/`fixable_by_args` policy, and RFC 6902 `suggested_patch` objects.[^docs-contract][^schema-envelope][^docs-errors][^src-cli-types][^src-error-policy][^src-context]

# Invocation grammar and shadowing rules

Commands follow the positional layout `frdc [leading-global-flags] <op-path> [op-flags | --params '{...}'|@file|-] [trailing-global-flags]`, where `<op-path>` accepts `1` to `3` space-separated tokens (`estimate multivariate var`) or a canonical dot-ID (`estimate.multivariate.var`).[^docs-contract][^src-parser]

- **Long-only flags**: Flags match `^--[a-z][a-z0-9-]+$` (`--flag val` or `--flag=val`). Single-letter short flags (`-f`, `-v`, `-h`) fail immediately with `usage/short-flag-unsupported` (exit `2`, with `-h` specifically guiding callers to `frdc [<command>] --help --out-format text` and `schema_ref = "frdc://docs/quickref"`), while negative numeric literals (`-1`, `-.25`) parse as values. Booleans accept `--flag`, `--flag=true|false`, or `--no-<flag>`, and arrays accept CSV (`a,b`), repeated flags, ranges (`a:b`, `a:step:b`), or bracketed JSON arrays (`--theta "[0.1,-0.05]"` parsed via JSON before CSV fallback; malformed bracketed JSON raises `usage/invalid-type`).[^docs-contract][^src-cli-types]
- **Zero-spawn incomplete-prefix diagnostics**: In `bin/frdc`, incomplete command prefixes such as `frdc estimate` resolve directly against `FRDCACHE v3` with zero Julia spawn, returning `usage/unknown-command` (exit `2`), listing available subcommands (up to 20 inline, plus `--help --out-format text`), and emitting a `/op` replace patch when exactly one subcommand matches; prefix-plus-flag queries like `frdc data list` rank `data.example --list` #1 via SQLite/parser flag boosting (`_rank_prefix_flag_candidates`).[^c-thin][^src-parser]
- **6 positional shorthands only**: Only `run <spec>`, `schema [<pillar>|<op-tokens>]`, `job status <job_id>`, `job result <job_id>`, `job cancel <job_id>`, and `job wait <job_id1> [<job_id2>...]` accept positional arguments; any other positional fails with `usage/unexpected-positional` (exit `2`).[^docs-contract]
- **`--params` conflict rule & `--data` alias (`#451`)**: Accepts inline JSON, `@file.json` (resolved relative to caller CWD and confined by `FRDC_DATA_ROOT`), or stdin `-`. Passing the same key in both `--params` and a CLI flag raises `usage/conflicting-options` (exit `2`) with an RFC 6902 `remove` patch targeting `/params/<key>`. Across the **81** handle-only `data.*` (`59`) and `io.*` (`22`) operations (`_supports_data_handle_alias` in `src/registry/bounds.jl`), `--data` aliases `--handle`; supplying both throws `usage/conflicting-options` with `remove /params/data`. Schemas enforce Draft 2020-12 `additionalProperties: false` and numeric bounds (`usage/out-of-range`) across 12 types (`string`, `int`, `float`, `bool`, `symbol`, `handle`, `handle_or_json`, `path`, `json`, `array_string`, `array_float`, `array_int`).[^docs-contract][^src-parser][^src-bounds]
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

- **Columnar default, RFC 8259 `null` non-finite side-channel, and metadata**: Tables default to `columns: {"col": [...]}` with typed `schema` (`float64`, `int64`, `bool`, `string`, `date`, `any`) plus optional `conf_level`, `band_type` (`"uniform"`/`"pointwise"`), and `crit_value`. Under `#452`, `write_json_value` defaults to `nonfinite = :null` so IEEE non-finite floats serialize strictly as RFC 8259 `null` in JSON arrays (like `missing`/`nothing`; `-0.0` normalizes to `0.0`), paired with an optional 0-based `"nonfinite": {"col": {"0": "NaN"|"Inf"|"-Inf"}}` side-channel (omitted when all cells are finite; `:string` opt-in retains legacy string tokens internally). Hypothesis-test envelopes attach `meta.test_metadata` (`h0`, `h1`, `cv_method`, `pvalue_method`, `nobs`, `lags`, `bandwidth`, `kernel`, `trend`, `reference`) via `extract_test_metadata(obj)`.[^docs-contract][^schema-envelope][^src-envelope][^src-test-meta]
- **Task-scoped `@warn` capture (`#447`)**: `_ContextLogger` records `Logging.Warn` messages into thread-safe `ctx.warnings_acc`; `take_warnings!(ctx; strip_stderr = true)` drains deduplicated, order-preserving warnings into `envelope.warnings` while stripping matching `"Warning: ..."` lines from `ctx.stderr_io` so warnings do not leak to raw stderr.[^src-context]
- **Other wire formats**: `ndjson` streams rows (adding `"_table"` when multi-table and `"_nonfinite"` per row when non-finite cells occur); `csv` emits RFC-4180 for one table (multi-table envelopes require `--view` or fail with `usage/ambiguous-view`); `text`, `latex`, and `html` emit `reports[fmt]` from `MacroEconometricModels.report()` or fallback TSV. Optional `FRDC_FORMAT` (`json|ndjson|csv|text|latex|html`) overrides the default format when no CLI format flag is supplied; invalid values fail with `usage/invalid-choice` (exit `2`).[^docs-contract][^src-cli-types][^c-thin]
- **Auto-spill (`--max-output-bytes`)**: Active on `json` responses when `> 0`. Oversized payloads atomically write `.frdc-spill/<agent>/spill_<pid>_<ns>_<seq>.jld2` (serializable handles or table-only fallback archives readable via `handle.info`/`handle.keys`/`handle.show`/`data.export`), append `ArtifactPayload(kind="spill")` with SHA-256 and byte size, and progressively narrow inline rows `(100, 50, 20, 10, 5, 3)` down to `spill_summary` or `[]`.[^docs-contract][^src-spill]

# Exit codes, 183 error codes, and RFC 6902 self-healing

`frdc` uses strictly exit codes `0..6` plus C99 `130` (there is no exit code `7`).[^docs-errors][^src-errors]

| Exit | Namespace | Count | Scope |
|---|---|---|---|
| `0` | — | — | Success (`status = "ok"`) or `--async` accepted (`sweep` still requires checking `tables[0].columns.status`) |
| `1` | `internal/*` | `2` | `internal/arena-refcount`, `internal/unexpected` |
| `2` | `usage/*` | `81` | Syntax, short flags, invalid params/bounds/choices/`usage/invalid-solver-option`, pillar/path denial, DAG/DSL sandbox, resource guardrails |
| `3` | `data/*` | `31` | Missing file, non-`.jld2`, bundle mismatch, non-serializable types, `DataValidationError`, `SerializationError` |
| `4` | `spec/*` | `19` | `SpecificationError`, dimension mismatch, wrong handle type, unplottable object |
| `5` | `model/*` | `7` | `ConvergenceError`, `IdentificationError`, `SingularSystemError`, `DSGESolveError`, `StochasticSingularityError`, `model/domain`, `model/macro-error` |
| `6` | `env/*` | `43` | Missing optional deps, SQLite errors, Overwatch/IPC/queue/quota/RSS/OOM/budget errors, `env/daemon-already-running`, `env/cancelled`, `env/distributed-unsupported`, plus `env/{missing-binary,permission-denied,timeout,unsupported-platform}` |
| `130` | — | — | C99 `SIGINT`/signal termination (Envelope v2 `env/cancelled` uses exit `6`) |

## Canonical 1-to-1 `error_policy` (`#453`)

Both Julia `error_policy` (`src/output/error_policy.jl`, enforced inside `FrdcError(...)`) and C99 `frdc_error_policy` (`packaging/thin_wrapper/frdc_thin.c`) derive `(exit_code, retryable, fixable_by_args)` deterministically from `error.code`:[^src-error-policy][^src-errors][^c-thin]

- **`retryable`**: `true` strictly for transient `env/*` runtime conditions (excluding `env/unsupported-platform`, `env/missing-binary`, and `env/permission-denied`); `false` for `internal/*`, `usage/*`, `data/*`, `spec/*`, and `model/*`.
- **`fixable_by_args`**: `true` for `usage/*`, `spec/*`, `model/*`, `data/*` (excluding `data/corrupt-handle`, `data/integrity-failed`, and `data/io-error`), plus `env/budget-exceeded` and `env/timeout`; `false` otherwise.

All 8 upstream `MacroModelError` subtypes map 1-to-1 inside `src/output/errors.jl` (all `retryable = false`, `fixable_by_args = true` via `error_policy`): `DataValidationError` (`data/validation`, exit `3`), `SerializationError` (`data/serialization`, exit `3`), `SpecificationError` (`spec/invalid`, exit `4`, with tailored hints for `@parameters`/`@observe` comma tuple-assignment and `E_expect`), `ConvergenceError` (`model/convergence`, exit `5`, with RFC 6902 `"add"` patch raising `max_iter` to `2000` floor when `<= 1000` or `2x` on `structural.solve` via `/params/solver_opts/max_iter` and on ops declaring `:max_iter` via `/params/max_iter`), `IdentificationError` (`model/identification`, exit `5`), `SingularSystemError` (`model/singular`, exit `5`), `DSGESolveError` (`model/dsge-solve`, exit `5`, with `--allow-indeterminate` guidance when non-determinate), and `StochasticSingularityError` (`model/stochastic-singularity`, exit `5`). Incompatible `MEM.solve` `MethodError` also maps to `spec/invalid` (exit `4`, `field = "solver"`).[^docs-contract][^src-errors][^src-error-policy]

`error` carries `{code, exit_code, retryable, fixable_by_args, message, mems_exception?, field?, expected?, got?, fix_hint?, suggested_patch?, schema_ref}`.[^docs-contract][^schema-envelope] Every error always populates canonical `schema_ref` as `"frdc://schema/<op_id>"` for registered operations or `"frdc://docs/quickref"` when no specific op applies.[^src-errors] `schema/envelope-v2.json` defines `JsonPatchOp` with `"op"` in `["add", "remove", "replace", "move"]`, requiring `"from"` whenever `"op" == "move"`; `src/registry/bounds.jl` emits single-op `"move"` (`from` -> `path`, falling back to `"remove"` when the target exists) for typos, singular/plural fixes, and cross-pillar flag synonyms (`depvar <-> outcome`, `horizons <-> horizon`, `format <-> backend`, `handles -> left|handle1`).[^schema-envelope][^src-bounds] When `fixable_by_args == true`, apply `suggested_patch` or dereference `schema_ref` and retry at most twice; retry the identical request unchanged only when `retryable == true`.[^docs-footguns]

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
[^src-error-policy]: Friedman-cli canonical 1-to-1 error policy source
[^src-context]: Friedman-cli ExecutionContext and warning capture source
[^src-test-meta]: Friedman-cli hypothesis-test metadata extractor source
[^src-spill]: Friedman-cli auto-spill writer source
[^src-cli-types]: Friedman-cli CLI flag, JSON-array, and FRDC_FORMAT helpers
[^src-bounds]: Friedman-cli schema bounds and synonym patch source
[^c-thin]: C99 thin wrapper CLI fastpath and prefix diagnostics
