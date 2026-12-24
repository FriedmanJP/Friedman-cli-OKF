---
type: Feature
title: "Model Context Protocol (MCP) Zero-Julia C99 Proxy, Topologies, Resources, and 64 KiB Auto-Spill"
description: "Multiplexed stdio JSON-RPC 2.0 MCP server (2024-11-05) with zero-Julia C99 proxy discovery, minimal/all/flat tool topologies, pillar-masked schema and markdown resources, progress/cancellation streams, and 64 KiB auto-spill archives."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/engine/mcp.jl
tags: [infrastructure, mcp, json-rpc, proxy, resources, auto-spill, serve, control]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:20:00Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
sources:
  - id: src-mcp
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/engine/mcp.jl
    title: "Friedman-cli pure-Julia MCP server source"
  - id: c-mcp-proxy
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/packaging/thin_wrapper/mcp_proxy.c
    title: "Friedman-cli zero-Julia C99 MCP proxy source"
  - id: src-core-handle
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/core_handle.jl
    title: "Friedman-cli serve op handler source"
  - id: src-embedded-docs
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/engine/embedded_docs.jl
    title: "Friedman-cli embedded MCP instructions and doc resources"
  - id: docs-orch
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/docs/src/orchestration.md
    title: "Friedman-cli Orchestration Guide"
  - id: docs-arch
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/docs/src/internals/architecture.md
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

In standalone C99 builds (`bin/frdc`), `packaging/thin_wrapper/mcp_proxy.c` loads `FRDCACHE v3` and `share/frdc/frdc_search.sqlite` once at startup and handles `initialize`, `ping`, `tools/list`, `resources/list`, `resources/templates/list`, `resources/read`, `frdc_discover`, and `frdc_schema` in `< 2 ms` in-process with zero Julia spawn, while multiplexing up to **128** concurrent out-of-order `tools/call` streams over `FRDIPC v3` to Overwatch.[^c-mcp-proxy][^docs-orch][^docs-arch] Pure-Julia `src/engine/mcp.jl` exposes the identical contract when run without the C99 proxy.[^src-mcp][^docs-orch]

| `--mode` | `--pillars` | Tool Count | Exposed Tools |
|---|---|---|---|
| `all` *(default)* | `all` *(default)* | `18` | `7` control (`frdc_discover`, `frdc_exec`, `frdc_run_dag`, `frdc_handle`, `frdc_schema`, `frdc_job`, `frdc_sweep`) + `11` pillar routers (`frdc_core`..`frdc_plotting`) |
| `all` | Scoped `k < 11` pillars | `5 + k` | `5` control (omits `frdc_exec`, `frdc_schema`) + `k` pillar routers (e.g., `multivariate,structural` = `7` tools) |
| `minimal` | `all` or subset | `6` | `frdc_discover`, `frdc_exec`, `frdc_run_dag`, `frdc_handle`, `frdc_job`, `frdc_sweep` (enforces active `pillar_mask`) |
| `flat` | Subset / `--ops` | `<= 64` | `5` control + direct leaf `frdc_<op_id_underscored>` tools (`--pillars structural` = `43` tools). Exceeding `64` returns JSON-RPC `-32602` (`usage/mcp-flat-cap`, exit `2` in Julia CLI). |

# Self-teaching instructions and `resources/*`

Every `initialize` response emits a compact (`<= 350 tok`) bootstrap card under top-level `instructions` plus `capabilities.resources = {"subscribe": false, "listChanged": false}`.[^docs-orch][^src-embedded-docs]

- **Four Markdown documentation URIs (`resources/list`, `text/markdown`)**: `frdc://docs/quickref`, `frdc://docs/footguns`, `frdc://docs/recipes`, and `frdc://docs/skill` (lowered of Documenter `@id`/`@ref`/`@raw` syntax).[^docs-orch][^src-embedded-docs]
- **Dynamic schema template (`resources/templates/list`, `application/json`)**: `frdc://schema/{op_id}` makes every canonical `ErrorPayload.schema_ref` live-dereferenceable via `resources/read`. Unknown URIs/ops return JSON-RPC `-32002`; ops excluded by `--pillars` or missing/non-string `params.uri` return `-32602`.[^docs-orch]

# Progress, cancellation, precedence, and `64 KiB` auto-spill

- **Streaming & detached execution**: Passing `_meta.progressToken` relays worker `MSG_PROGRESS` frames as `notifications/progress` (throttled `>= 250 ms` per slot). `notifications/cancelled` forwards `MSG_CANCEL_REQ` immediately (and `FRDC_MCP_CANCEL_ON_EOF=1` cancels in-flight calls on stdin EOF). Passing `_meta.detached: true` submits a detached Overwatch job returning `job_id` immediately.[^docs-orch]
- **Option precedence**: `cwd` comes from proxy `getcwd()`; `data_root` from `FRDC_DATA_ROOT`; `agent_id` resolves `args.agent_id`/`args.caller_agent_id` > `FRDC_AGENT_ID` > `initialize.params.clientInfo.name` > `"default"`; `max_output_bytes` resolves `args.max_output_bytes` > session flag > `FRDC_MAX_OUTPUT_BYTES` > **`65536`** (`64 KiB`; `0` disables spill). Oversized inline tables spill to `.frdc-spill/<agent>/` (readable via `frdc_handle` `handle.show`/`data.export`).[^docs-orch][^src-mcp]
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
[^docs-orch]: Friedman-cli Orchestration Guide
[^docs-arch]: Friedman-cli Runtime Architecture
