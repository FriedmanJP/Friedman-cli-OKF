---
type: Feature
title: "Parallel DAG v2 Arena Orchestrator and Cartesian, Zip, or Shifted-Halton Parameter Sweeps"
description: "Single-shot DAG v2 execution with zero-copy ObjectArena step references, wave fan-out, and Kahn cycle checks alongside homotopy-warm-started cartesian, zip, and shifted-Halton parameter sweeps with silent exit-0 status checking."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/orchestration.md
tags: [infrastructure, dag, run, sweep, arena, homotopy, halton, control]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:31Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:20Z", method: "machine-confirmed" }
sources:
  - id: docs-orch
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/orchestration.md
    title: "Friedman-cli Orchestration Guide"
  - id: schema-dag
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/schema/dag-v2.json
    title: "Friedman-cli DAG v2 JSON Schema"
  - id: src-dag
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/engine/dag.jl
    title: "Friedman-cli DAG v2 execution engine source"
  - id: src-dedup
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/engine/compute_dedup.jl
    title: "Friedman-cli compute deduplication warning replay source"
  - id: src-spill
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/spill.jl
    title: "Friedman-cli auto-spill writer source"
  - id: src-arena
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/engine/arena.jl
    title: "Friedman-cli zero-copy ObjectArena source"
  - id: src-sweep
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/sweep.jl
    title: "Friedman-cli parameter sweep handler source"
  - id: src-core-handle
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/core_handle.jl
    title: "Friedman-cli run op handler source"
  - id: docs-footguns
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/footguns-and-recovery.md
    title: "Friedman-cli Footguns and Recovery"
---

This concept covers the two multi-step execution operations in the `control` pillar: `run` (DAG v2 arena orchestrator) and `sweep` (multi-point parameter grids with IR caching and homotopy continuation).[^docs-orch][^src-core-handle][^src-sweep]

# Parallel DAG v2 (`run`, `schema/dag-v2.json`)

`frdc run` executes a JSON pipeline specified via positional shorthand `frdc run <spec>` or `--spec` (inline JSON, confined `@file.json`, or stdin `-`).[^docs-orch][^src-core-handle]

- **Parameters**: `--spec*` (`string`, required; inline JSON, `@file.json`, or `-`) and `--on-error` (`string{fail_fast,continue_independent}`, optional CLI override).[^src-core-handle]
- **Top-level schema fields**: `schema_version: 2` (`dag_version: 2` also accepted), optional `seed` (`integer | null`, default `42`), `on_error` (`"fail_fast"` | `"continue_independent"`), optional `defaults` (`table_layout`, `detail`, `wire_precision`, `format`), and `nodes` (`minItems: 1` in `schema/dag-v2.json`; runtime cap `<= 500` enforced in `src/engine/guardrails.jl`, throwing `usage/resource-limit-exceeded`).[^schema-dag][^docs-orch]
- **Node schema fields**: Required `id` (unique dot-free `^[A-Za-z][A-Za-z0-9_-]*$`) and `op` (canonical dot-ID subject to active `--pillars` mask); optional `params` (`"$step_id"` or `"$step_id.field"` references), `depends_on` (explicit edges), `emit` (`true`, `false`, or `{view, select, horizons, shocks, vars, max_rows, detail, table_layout}`), `persist` (confined `.jld2` or `ws.jld2#key`), `plot` (string path or `{out|path, theme, var, shock, vars, var_labels, view, width, height, dpi, title}`), and `report` (`true`, `"text"|"latex"|"html"`, or `{backend, conf_level, repro, max_rows}`).[^schema-dag]
- **Execution guarantees**: `validate_dag` statically checks duplicate IDs (`usage/dag-duplicate-id`), unknown ops (`usage/unknown-op`), pillar masks (`usage/pillar-denied`), `$step` refs (`usage/dag-ref`), `persist` confinement (`usage/path-denied`), and acyclicity via Kahn's algorithm (`usage/dag-cycle`). Independent nodes in each topological wave fan out concurrently; `ObjectArena` holds each intermediate object with exact consumer ref-counting and evicts immediately upon completion or skip. Per-node streams seed `Xoshiro(hash(seed, hash(node_id)))` for thread-count invariance. Under `continue_independent`, failed branches skip only transitive dependents and emit `status = "partial"`.[^docs-orch][^src-dag][^src-arena]
- **Confidence forwarding, table metadata, and warning propagation (`#447`, `#449`, `#450`, `#452`)**: Each DAG node forwards `params[:conf_level]` (`req_conf_f`) to `render_report` and `ok_envelope` whenever the node's `report` or `emit` dict omits `"conf_level"`. `_table_payload_to_dict` emits optional `conf_level`, `band_type`, `crit_value`, and 0-based `nonfinite` maps (`_collect_table_nonfinite`); under auto-spill truncation, `_truncate_dag_table_dict` prunes row indices `>= n_keep` from `"nonfinite"` and removes the map when empty or `n_keep == 0`. Task-scoped `@warn` messages flow through `take_warnings!(node_ctx)`/`emit_ctx`, `compute_dedup.jl` caches and replays `warnings::Vector{String}` alongside `stderr_text` (`_dedup_replay_warnings!`), and `_append_unique_warnings!` deduplicates warnings across node records (including failed nodes) and top-level `envelope.warnings`.[^src-dag][^src-dedup][^src-spill]

# Parameter sweeps (`sweep`)

`frdc sweep` evaluates multi-point grids over either a structural target (`--preset`, `--dsl`, or `--handle`, reusing the 64-entry `GLOBAL_COMPILED_CACHE` LRU IR cache) or a general operation (`--op <dot.id>` + `--base-params`), returning one compact columnar table instead of `N` envelopes.[^docs-orch][^src-sweep]

| Flag | Type / Choices / Default / Bounds | Semantics |
|---|---|---|
| `--preset`, `--dsl`, `--handle` | `string`, `path`, `handle` | Structural sweep target (reuses `CompiledEconomy` IR cache) |
| `--op`, `--base-params` | `string`, `json` | General operation sweep target and shared baseline parameter dict |
| `--grid*` | `json` *(required)* | Map from parameter names to value arrays or `{"min": a, "max": b, "steps": n}` objects (`n` accepted as alias for `steps`) |
| `--grid-mode` | `symbol{cartesian,zip,halton,sobol} = 'cartesian'` | Full product, element-wise pairing, or Cranley-Patterson shifted Halton sequence on the first 25 primes (`<= 25` dims; `sobol` is a legacy alias for shifted Halton) |
| `--metrics` | `array_string = []` | Optional metric subset to extract per point |
| `--solve-order` | `int = 1` (`min = 1`) | Perturbation order for structural sweeps |
| `--homotopy` | `bool = true` | Boustrophedon snake ordering in `cartesian` mode (chains steady-state warm starts in structural mode; traversal ordering only in `--op` mode) |
| `--save-bundle` | `path` | Atomic single-lock batch bundle destination (`save_bundle_batch!`) |
| `--bundle-mode` | `symbol{merge,replace} = 'merge'` | Merge into or replace `--save-bundle` archive |
| `--shard` | `symbol{auto,local,broker} = 'auto'` | `auto` runs locally; `broker` distributes `--op` sweeps across Overwatch only when `--save-bundle` is omitted (throws `env/overwatch-required` if unreachable; warns and falls back locally with `--save-bundle` or in structural mode) |
| `--max-points` | `int = 512` (`min = 1`) | Maximum allowed expanded grid points (`usage/resource-limit-exceeded` above cap) |

> **Silent exit-0 trap & error surfacing**: `frdc sweep` exits `0` (`status = "ok"`) even when 100% of grid points fail (for example, invalid preset kwargs, non-numeric/non-finite parameter values raising `usage/invalid-type`, or solver divergence). Whenever any point fails or an `irf.*` metric hits an indeterminate/solve error (`DSGESolveError`, recorded as `NaN`), the result table appends an `:error` column with per-point reasons and `warnings[]` summarizes failure and IRF-indeterminacy counts plus the first 10 `"point i: ..."` details (with an overflow note beyond 10). Per-point task-scoped `@warn` messages (including warnings returned from broker-sharded `--shard broker` points) are captured via `take_warnings!(pt_ctx)` and deduplicated into `envelope.warnings`. Always inspect 0-based `tables[0].columns.status` (`"ok"` vs `"error"`), `columns.error`, and `warnings[]`.[^docs-orch][^docs-footguns][^src-sweep]

Both `run` and `sweep` belong to `control` and have `upstream_fn = null`, `produces_handle = false`, and `supports_plot = false`; `run` has `accepts_handle = false`, while `sweep` has `accepts_handle = true` (DAG nodes individually invoke downstream ops that may accept/produce handles and plots).[^src-core-handle][^src-sweep]

# Examples

```bash
# Single-shot parallel DAG v2: VAR(2) -> parallel Cholesky IRF + Forecast
frdc run '{"schema_version":2,"seed":42,"on_error":"continue_independent","nodes":[{"id":"fit","op":"estimate.multivariate.var","params":{"data":":denmark","cols":["LRM","LRY","IBO","IDE"],"lags":2},"persist":"ws.jld2#var2","emit":false},{"id":"irf","op":"irf","params":{"handle":"$fit","horizons":20,"method":"cholesky"},"plot":"irf.svg","emit":{"horizons":[0,1,4,8,12]}},{"id":"fc","op":"forecast.run","params":{"handle":"$fit","horizons":8},"report":"latex"}]}'

# Homotopy cartesian sweep across structural preset parameter
frdc sweep --preset woodford_2003 --grid '{"r":{"min":0.5,"max":0.9,"steps":5}}' --grid-mode cartesian --homotopy
```

# See also

* [CLI Invocation Grammar, Shadowing Aliases, Envelope v2 Contract, and RFC 6902 Self-Healing](cli-grammar-envelope.md) - `mode = "dag"` Envelope v2 fields and `FRDC_DATA_ROOT` confinement.
* [C99 Overwatch 3-Lane Worker Broker, Persistent Daemon, Cache Control, and Async Job Queue](overwatch-daemon-jobs.md) - Worker pool backing `--shard broker` sweeps and async `--async` DAGs.

[^docs-orch]: Friedman-cli Orchestration Guide
[^schema-dag]: Friedman-cli DAG v2 JSON Schema
[^src-dag]: Friedman-cli DAG v2 execution engine source
[^src-dedup]: Friedman-cli compute deduplication warning replay source
[^src-spill]: Friedman-cli auto-spill writer source
[^src-arena]: Friedman-cli zero-copy ObjectArena source
[^src-sweep]: Friedman-cli parameter sweep handler source
[^src-core-handle]: Friedman-cli run op handler source
[^docs-footguns]: Friedman-cli Footguns and Recovery
