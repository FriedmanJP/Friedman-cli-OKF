---
type: Feature
title: "Model Context Protocol (MCP) Zero-Julia C99 Proxy, Topologies, Resources, and 64 KiB Auto-Spill"
description: "Multiplexed stdio JSON-RPC 2.0 MCP server (2024-11-05) with zero-Julia C99 proxy discovery, minimal/all/flat tool topologies, pillar-masked schema and markdown resources, progress/cancellation streams, and 64 KiB auto-spill archives."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/engine/mcp.jl
tags: [infrastructure, mcp, json-rpc, proxy, resources, auto-spill, serve, control]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:31Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:20Z", method: "machine-confirmed" }
sources:
  - id: src-mcp
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/engine/mcp.jl
    title: "Friedman-cli pure-Julia MCP server source"
  - id: c-mcp-proxy
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/packaging/thin_wrapper/mcp_proxy.c
    title: "Friedman-cli zero-Julia C99 MCP proxy source"
  - id: src-core-handle
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/core_handle.jl
    title: "Friedman-cli serve op handler source"
  - id: src-embedded-docs
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/engine/embedded_docs.jl
    title: "Friedman-cli embedded MCP instructions and doc resources"
  - id: src-spill
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/spill.jl
    title: "Friedman-cli auto-spill metadata and DAG truncation source"
  - id: docs-orch
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/orchestration.md
    title: "Friedman-cli Orchestration Guide"
  - id: docs-arch
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/internals/architecture.md
    title: "Friedman-cli Runtime Architecture"
---

The single `serve` operation (`control` pillar, `upstream_fn = null`) runs the multiplexed stdio JSON-RPC 2.0 Model Context Protocol server implementing `protocolVersion: "2024-11-05"`.[^src-mcp][^src-core-handle][^docs-orch]

# Operation (`serve` / `frdc serve`)

`cli_cmd = frdc serve`, `pillar = control`, `upstream_fn = null`, `accepts_handle = false`, `produces_handle = false`, `supports_plot = false`.[^src-core-handle]

| Flag | Type / Choices / Default | Behavior |
|---|---|---|
| `--mcp` | `bool = true` | Enables MCP stdio JSON-RPC 2.0 mode |
| `--mode` | `symbol{all,minimal,flat} = 'all'` | Tool exposure topology (orthogonal to `--pillars`) |
| `--pillars` | `string = 'all'` | Comma-separated pillar filter mask (or `'all'`) enforced across tools and `frdc://schema/{op_id}` reads |
| `--ops` | `array_string` | Explicit op allowlist for narrowing `--mode flat` below the 64-tool cap |

# Zero-Julia C99 proxy and tool topologies

In standalone C99 builds (`bin/frdc`), `packaging/thin_wrapper/mcp_proxy.c` receives the preloaded `FRDCACHE v3` pack, defines fallback version macro guards (`FRDC_CLI_VERSION = "2.1.2"`, `FRDC_MEMS_VERSION = "2.2.3"`, `FRDC_JULIA_VERSION = "1.13"`), and resolves `frdc_search.sqlite` lazily via `mcp_resolve_search_db_path()` (`FRDC_SEARCH_DB`, else `<exe_dir>/../share/frdc/frdc_search.sqlite`, else `<exe_dir>/share/frdc/frdc_search.sqlite`; cached globally in `search_sqlite.c` on first search, `usage/unknown-op` suggestion, or `frdc://okf/` read). It handles `initialize`, `ping`, `tools/list`, `resources/list`, `resources/templates/list`, `resources/read`, `frdc_discover`, and `frdc_schema` in `< 2 ms` in-process with zero Julia spawn, while multiplexing up to **128** concurrent out-of-order `tools/call` streams over `FRDIPC v3` to Overwatch.[^c-mcp-proxy][^docs-orch][^docs-arch] All C99 MCP error payloads (`mcp_emit_error`, `mcp_emit_overload_error` for `"env/queue-full"`, and `mcp_emit_tool_error_envelope_ex`) call `frdc_error_policy` to emit both `retryable` and `fixable_by_args` (`exit_code = 6` for `env/*`, `2` otherwise on `mcp_emit_error`).[^c-mcp-proxy] Pure-Julia `src/engine/mcp.jl` exposes the identical contract when run without the C99 proxy (and additionally forwards `okf`/`concept` args inside `frdc_discover`/`frdc_schema`, whereas C99 calls `frdc_build_schema_json` with `include_okf = 0, concept = NULL`).[^src-mcp][^docs-orch][^c-mcp-proxy]

| `--mode` | `--pillars` | Tool Count | Exposed Tools |
|---|---|---|---|
| `all` *(default)* | `all` *(default)* | `18` | `7` control (`frdc_discover`, `frdc_exec`, `frdc_run_dag`, `frdc_handle`, `frdc_schema`, `frdc_job`, `frdc_sweep`) + `11` pillar routers (`frdc_core`..`frdc_plotting`) |
| `all` | Scoped `k < 11` pillars | `5 + k` | `5` control (omits `frdc_exec`, `frdc_schema`) + `k` pillar routers (e.g., `multivariate,structural` = `7` tools) |
| `minimal` | `all` or subset | `6` | `frdc_discover`, `frdc_exec`, `frdc_run_dag`, `frdc_handle`, `frdc_job`, `frdc_sweep` (enforces active `pillar_mask`) |
| `flat` | Subset / `--ops` | `<= 64` | `5` control + direct leaf `frdc_<op_id_underscored>` tools (`--pillars structural` = `43` tools). Validated eagerly at `frdc serve` startup (`mcp_validate_flat_cap` in C99 proxy emits exit `2` `usage/mcp-flat-cap` immediately, with JSON-RPC `-32602` fallback in `tools/list`; pure-Julia `build_mcp_tools()` throws `usage/mcp-flat-cap` with exit `2` and `schema_ref = "frdc://schema/serve"`). |

# Self-teaching instructions and `resources/*`

Every `initialize` response emits a compact (`<= 350 tok`) bootstrap card under top-level `instructions` plus `capabilities.resources = {"subscribe": false, "listChanged": false}`.[^docs-orch][^src-embedded-docs]

- **Four Markdown documentation URIs (`resources/list`, `text/markdown`)**: `frdc://docs/quickref`, `frdc://docs/footguns`, `frdc://docs/recipes`, and `frdc://docs/skill` (lowered of Documenter `@id`/`@ref`/`@raw` syntax).[^docs-orch][^src-embedded-docs]
- **Two dynamic resource templates (`resources/templates/list`)**: `frdc://schema/{op_id}` (`application/json`) makes every canonical `ErrorPayload.schema_ref` live-dereferenceable via `resources/read`, and `frdc://okf/{concept_id}` (`text/markdown`) serves optional Tier-3 OKF v0.3 concept cards from `frdc_search.sqlite` (`okf_concepts` via `mcp_resolve_search_db_path()` and `frdc_search_read_okf_json`, with frontmatter-stripped, path-confined `FRDC_OKF_DIR` fallback in pure-Julia MCP only). Unknown URIs/ops return JSON-RPC `-32002`; ops excluded by `--pillars` or missing/non-string `params.uri` return `-32602`.[^docs-orch][^src-embedded-docs][^c-mcp-proxy]

# Progress, cancellation, precedence, and `64 KiB` auto-spill

- **Streaming & detached execution**: Passing `_meta.progressToken` relays worker `MSG_PROGRESS` frames as `notifications/progress` (throttled `>= 250 ms` per slot). `notifications/cancelled` forwards `MSG_CANCEL_REQ` immediately (and `FRDC_MCP_CANCEL_ON_EOF=1` cancels in-flight calls on stdin EOF). Passing `_meta.detached: true` submits a detached Overwatch job returning `job_id` immediately.[^docs-orch]
- **Option precedence & warning routing**: `cwd` comes from proxy `getcwd()`; `data_root` from `FRDC_DATA_ROOT`; `agent_id` resolves `args.agent_id`/`args.caller_agent_id` > `FRDC_AGENT_ID` > `initialize.params.clientInfo.name` > `"default"`; `max_output_bytes` resolves `args.max_output_bytes` > session flag > `FRDC_MAX_OUTPUT_BYTES` > **`65536`** (`64 KiB`; `0` disables spill). Oversized inline tables spill to `.frdc-spill/<agent>/` (readable via `frdc_handle` `handle.show`/`data.export`); `_truncate_table_head` preserves `conf_level`, `band_type`, and `crit_value` on truncated `TablePayload`s, while `_truncate_dag_table_dict` prunes 0-based `nonfinite` row indices `>= n_keep` (dropping `"nonfinite"` when empty or `n_keep == 0`). In pure-Julia MCP mode, `frdc_run_dag` wraps `execute_dag` in `with_execution_context(ctx)` and `frdc_exec`/router calls run `execute_op`, routing task-scoped `@warn` messages into `envelope.warnings`.[^docs-orch][^src-mcp][^src-spill]
- **Inline narrowing args**: `frdc_exec` and pillar routers accept `format`/`out_format`, `table_layout`, `detail`, `precision`, `view`/`slice_view`, `select`, `horizons`/`slice_horizons`, `shocks`/`slice_shocks`, `vars`/`slice_vars`, and `max_rows`/`slice_max_rows`.[^docs-orch][^src-mcp]

# Examples

```bash
# Dry-run tool topology introspection (no stdio MCP loop)
frdc serve --no-mcp --mode all --pillars multivariate,structural
```

```json
{
  "mcpServers": {
    "friedman": {
      "command": "frdc",
      "args": ["serve", "--mcp", "--mode", "all", "--pillars", "multivariate,structural"],
      "env": {
        "FRDC_DATA_ROOT": "/path/to/workspace",
        "FRDC_MAX_OUTPUT_BYTES": "65536"
      }
    }
  }
}
```

# See also

* [Zero-Boot FRDCACHE v3 Schema Discovery, SQLite+FTS5 Concept Search, and Offline Agent Skills](discovery-sqlite-skills.md) - Embedded `FRDCACHE v3` resources and SQLite+FTS5 catalog powering `< 2 ms` MCP discovery.
* [C99 Overwatch 3-Lane Worker Broker, Persistent Daemon, Cache Control, and Async Job Queue](overwatch-daemon-jobs.md) - `FRDIPC v3` worker pool handling multiplexed `tools/call` streams and `_meta.detached`.

[^src-mcp]: Friedman-cli pure-Julia MCP server source
[^c-mcp-proxy]: Friedman-cli zero-Julia C99 MCP proxy source
[^src-core-handle]: Friedman-cli serve op handler source
[^src-embedded-docs]: Friedman-cli embedded MCP instructions and doc resources
[^src-spill]: Friedman-cli auto-spill metadata and DAG truncation source
[^docs-orch]: Friedman-cli Orchestration Guide
[^docs-arch]: Friedman-cli Runtime Architecture
