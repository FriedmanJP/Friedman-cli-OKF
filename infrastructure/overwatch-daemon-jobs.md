---
type: Feature
title: "C99 Overwatch 3-Lane Worker Broker, Persistent Daemon, Cache Control, and Async Job Queue"
description: "Zero-GC C99 Overwatch supervisor over FRDIPC v3 with 4-lane DRR queueing, AIMD throttling, 5-tier real-RSS governance, NDJSON WAL async jobs, persistent daemon lifecycle, LRU handle cache controls, and all 38 FRDC_* environment variables."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/internals/architecture.md
tags: [infrastructure, overwatch, daemon, jobs, cache, frdipc, wal, env-vars, control]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:47:44Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:48:41Z", method: "machine-confirmed" }
sources:
  - id: docs-arch
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/internals/architecture.md
    title: "Friedman-cli Runtime Architecture"
  - id: docs-orch
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/orchestration.md
    title: "Friedman-cli Orchestration Guide"
  - id: docs-errors
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/errors-and-env.md
    title: "Friedman-cli Error Codes and Environment Variables"
  - id: src-core-handle
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/core_handle.jl
    title: "Friedman-cli core/daemon/cache handlers source"
  - id: src-jobs
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/jobs.jl
    title: "Friedman-cli async job handlers source"
  - id: src-ipc
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/engine/ipc.jl
    title: "Friedman-cli FRDIPC v2/v3 framing source"
  - id: c-hw-detect
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/packaging/thin_wrapper/frdc_hw_detect.h
    title: "Overwatch hardware profile detection header"
  - id: c-overwatch-core
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/packaging/thin_wrapper/overwatch_core.c
    title: "Overwatch broker core implementation"
  - id: c-overwatch-jobs
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/packaging/thin_wrapper/overwatch_jobs.c
    title: "Overwatch async job WAL manager"
  - id: c-sys-linux
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/packaging/thin_wrapper/sys_linux.c
    title: "Overwatch Linux epoll/cgroup backend"
  - id: c-sys-macos
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/packaging/thin_wrapper/sys_macos.c
    title: "Overwatch macOS kqueue/posix_spawn backend"
  - id: c-sys-win32
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/packaging/thin_wrapper/sys_win32.c
    title: "Overwatch Windows IOCP Named Pipe backend"
  - id: src-daemon-socket
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/engine/daemon_socket.jl
    title: "Friedman-cli standalone daemon socket probe source"
  - id: src-file-locks
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/storage/file_locks.jl
    title: "Friedman-cli striped RWLock and stale lock pruner"
  - id: c-thin
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/packaging/thin_wrapper/frdc_thin.c
    title: "C99 thin wrapper daemon and job CLI fastpaths"
  - id: c-thin-h
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/packaging/thin_wrapper/frdc_thin.h
    title: "C99 thin wrapper version macro guards and error policy header"
  - id: c-daemon-client
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/packaging/thin_wrapper/daemon_client.c
    title: "C99 daemon IPC client error policy and version macros"
  - id: tools-precompile-app
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/tools/precompile_app.jl
    title: "Tracked Tier-A PackageCompiler precompile workload"
  - id: tools-bench-release
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/tools/bench_release.py
    title: "Release latency benchmark harness with estimator suite"
---

This concept documents the zero-GC C99 Overwatch supervisor (`bin/frdc __overwatch`), `FRDIPC v3` wire protocol, persistent daemon lifecycle, LRU handle cache controls, NDJSON WAL async job queue, and all 38 `FRDC_*` environment variables (12 `control` operations total).[^docs-arch][^docs-errors][^src-core-handle][^src-jobs]

# Overwatch worker broker and `FRDIPC v3`

By default, `bin/frdc` auto-starts `<self_frdc> __overwatch` over OS-native IPC (`epoll` + staged `0600` UDS on Linux, `kqueue` + pure `posix_spawn` on macOS, IOCP + 16 overlapped owner-SID Named Pipe acceptors on Windows), detaching from transient caller CWDs.[^docs-arch][^c-overwatch-core][^c-sys-linux][^c-sys-macos][^c-sys-win32] Hardware sizing selects one of four profiles (`tiny`, `small`, `medium`, `large`) with worker count clamped to `1..16` (`FRDC_WORKERS` / `#define FRDC_OW_MAX_WORKERS 16`); every pooled worker pins `OPENBLAS_NUM_THREADS=1` and `JULIA_OBJCACHE=0`.[^docs-arch][^c-hw-detect]

- **4-lane scheduling (L0 in-broker + 3 DRR compute lanes)**: `L0` (`< 0.5 ms` in-broker) serves `MSG_HELLO`, `MSG_PING`, `MSG_SHUTDOWN`, `MSG_CANCEL_REQ`, and `MSG_JOB_QUERY`. Compute lanes `L1` (fast), `L2` (standard), and `L3` (heavy) use per-`agent_id` Deficit Round-Robin (quanta `4 / 10 / 30`, aging `5 s` L2 / `15 s` L3, queue caps `128 / 256 / 128` = `512` total, `64 MiB` pending buffer -> `env/queue-full`, `40%` per-agent cap -> `env/agent-quota-exceeded`).[^docs-arch]
- **AIMD limiter & affinity routing**: Adjusts `S_eff = max(1, floor(S_aimd * phi_mem))` (`0.70x` backoff on RTT `> 25 ms` or `T4` kills, `+1` per `5 s` clean window), routing via a 512-entry LRU artifact-affinity map, bounded-load JumpHash, and P2C with `FLAG_SOLO_PARALLEL` (`0x0400`).[^docs-arch]
- **5-tier real-RSS state machine (`250 ms` tick, `3 s` dwell)**: `T0` (`< 70%`, `phi=1.0`), `T1` (`>= 70%`, `phi=0.75`, incremental cache trim), `T2` (`>= 80%`, `phi=0.50`, full trim + GC, sheds L2/L3 with `env/memory-pressure`), `T3` (`>= 88%`, drains heaviest worker with `30 s` grace), and `T4` (`>= 95%`, immediate at `>= 100%`, kills heaviest worker process group, returns `env/oom-killed` to offending L3, requeues innocent L1/L2 siblings once).[^docs-arch]
- **`FRDIPC v3` (24-byte BE) and `v2` (16-byte BE)**: Both share magic `0x46524432` (`"FRD2"`) and `64 MiB` max payload (`64 KiB` chunked reads). `v3` adds 64-bit `stream_id`, `deadline_ms`, flags (`0x0001..0x0400`), and opcodes `0x01..0x12` (`MSG_PING`, `MSG_EXEC_*`, `MSG_CANCEL_REQ`, `MSG_MCP_*`, `MSG_SHUTDOWN`, `MSG_HELLO*`, `MSG_JOB_*`, `MSG_PROGRESS`, `MSG_REJECTED`, `MSG_WORKER_*`).[^src-ipc][^docs-arch]
- **Bounded Julia caches & stale lock pruning**: `GLOBAL_CACHE` (SHA-256 handle LRU, `FRDC_CACHE_MAX_MB`), `GLOBAL_COMPUTE_DEDUP` (`128 MiB` / `60 s` TTL memo ring), and `GLOBAL_COMPILED_CACHE` (64-entry `CompiledEconomy` IR LRU). Sidecar `.lock` files older than `3600 s` are opportunistically pruned (throttled to once per `300 s`) only after acquiring a non-blocking exclusive `flock` (or zero-share `CreateFileW` delete-on-close open on Windows) so live writers are never unlinked.[^docs-arch][^src-file-locks]

# Detached idempotent lifecycle and hijack guard

In `bin/frdc`, `frdc daemon start` detaches Overwatch idempotently: if a live broker/daemon already answers `FRDIPC_MSG_PING`, it returns immediately with `already_running: true` without disturbing active workers (pass `--foreground` to delegate explicit single-process foreground serving to Julia).[^c-thin] All four lifecycle subcommands (`daemon.{start,status,stop,restart}`) render multi-table `--out-format text` views directly in C99 in `< 5 ms`.[^c-thin] On standalone Julia daemon startup, `src/engine/daemon_socket.jl` probes the target socket first and rejects hijack attempts with `env/daemon-already-running` (exit `6`, `retryable = true`, `fixable_by_args = false` enforced by `error_policy` inside `FrdcError(...)`, `schema_ref = "frdc://schema/daemon.start"`).[^src-daemon-socket] Across C99 IPC paths (`overwatch_core.c`, `overwatch_jobs.c`, `daemon_client.c`, and `frdc_thin.c`), all error envelopes route through `frdc_error_policy` (emitting both `retryable` and `fixable_by_args` identically to Julia), while `overwatch_core.c` (via `frdc_overwatch.h`), `daemon_client.c`, `mcp_proxy.c`, and `frdc_thin.c` use the guarded `FRDC_CLI_VERSION` (`"2.1.2"`), `FRDC_MEMS_VERSION` (`"2.2.3"`), and `FRDC_JULIA_VERSION` (`"1.13"`) macros from `frdc_thin.h` (`overwatch_jobs.c` does not include `frdc_thin.h` or reference those macros).[^c-thin-h][^c-daemon-client][^c-overwatch-core][^c-overwatch-jobs]

## Tier-A precompile workload and release latency budgets (`#455`)

Standalone builds (`build_release.jl`) execute the tracked workload `tools/precompile_app.jl` (covering discovery, `data.example`, `var`, `irf`/`fevd`/`hd`/`forecast.run`, `handle.*`, tri-backend `report`, 4-format `plot`, Tier-A estimators `ms-ar`, `did` CS/TWFE, `local-level`, `iv` `:mroz`, `arima`, `garch`, `panel-reg`, `test.adf`, `bvar`, `vecm`, `lp`, `hp`, `johansen`, `leontief`/`ghosh`, `woodford_2003`, DAG, IPC framing, and MCP).[^tools-precompile-app] `tools/bench_release.py` checks cold/warm budgets (`--version`: `30 ms`, `schema --search huggett`: `35 ms`, `serve --mcp --mode all`: `30 ms`, `data example --dataset denmark`: `150 ms`) plus a 5th warm-daemon first-call estimator suite (`ms-ar`, `did` `callaway_santanna`, `local-level`, `iv` cleaned `:mroz`, `test.adf`; budget `2500 ms` each).[^tools-bench-release]

# Async job WAL (`overwatch_jobs.c`)

Overwatch tracks up to `1024` jobs in RAM and persists async-only state transitions to `journal.wal` and atomic `results/<job_id>.json` (`<= 256 MiB` / `1 h` LRU retention; `256 KiB` inline cap) under `FRDC_STATE_DIR`. Synchronous L1/L2 calls write zero WAL bytes. On restart, WAL replay reconciles orphaned `queued`/`running` jobs to `failed` with `env/broker-restarted`.[^docs-orch][^c-overwatch-jobs] Calling `job.*` against `--no-overwatch` or a standalone Julia daemon returns `env/overwatch-required` (exit `6`).[^docs-orch][^src-jobs]

# Operations (`control` pillar, 12 ops)

| Operation | CLI Command | Parameters (Flags, Type, Default, Bounds) | Behavior |
|---|---|---|---|
| `cache.stats` | `frdc cache stats` | *(none)* | Reports content-addressed `GLOBAL_CACHE` utilization, hits, misses, and evictions. |
| `cache.clear` | `frdc cache clear` | *(none)* | Evicts all entries from `GLOBAL_CACHE` and reports `previous_entries`/`previous_bytes`. |
| `daemon.start` | `frdc daemon start` | `--socket` (`string`), `--idle-seconds` (`int = 1800`, `min = 0`), `--soft-rss-mb` (`int = 1536`, `min = 0`), `--hard-rss-mb` (`int = 2048`, `min = 0`), `--foreground` (`bool = false`) | Starts detached Overwatch idempotently (`already_running: true` if live), or runs single-process Julia daemon in the foreground when `--foreground` is passed; standalone socket collisions raise `env/daemon-already-running`. |
| `daemon.restart` | `frdc daemon restart` | `--socket`, `--idle-seconds` (`1800`), `--soft-rss-mb` (`1536`), `--hard-rss-mb` (`2048`) | Stops any running daemon, waits for exit, and starts a fresh resident engine. |
| `daemon.status` | `frdc daemon status` | `--socket` (`string`) | Pings daemon/Overwatch and returns structured tables (`summary`, `workers`, `queues`, `scheduler`, plus `cache`/`compute_dedup`). |
| `daemon.stop` | `frdc daemon stop` | `--socket` (`string`) | Requests graceful daemon shutdown (`2 s` drain grace) and socket unlink. |
| `job.submit` | `frdc job submit` | `--op` (`string`), `--params` (`handle_or_json`), `--argv` (`array_string`), `--save` (`path`), `--agent-id` (`string`), `--budget-wall-ms` (`int`, `> 0`), `--budget-ram-mb` (`int`, `> 0`), `--socket` (`string`) | Enqueues a detached job (`job_<hex_ms>_<hex_seq>`); C99 binary also accepts `-- <op> <flags>` shorthand. Passing `<= 0` for either budget flag throws `usage/invalid-type`. |
| `job.status` | `frdc job status` | `--job-id*` (`string`), `--socket` (`string`) | Returns live `state` (`queued\|running\|succeeded\|failed\|cancelled`), timestamps, and exit/error codes (`< 1 ms`). Positional: `job status <id>`. |
| `job.result` | `frdc job result` | `--job-id*` (`string`), `--socket` (`string`) | Fetches completed Envelope v2 from RAM or `results/<job_id>.json` (`env/job-not-ready` if incomplete). Positional: `job result <id>`. |
| `job.wait` | `frdc job wait` | `--job-ids` (`array_string = []`), `--job-id` (`string`), `--mode` (`symbol{all,any}`), `--all` (`bool = false`), `--any` (`bool = false`), `--timeout-ms` (`int = 30000`, `min = 0`), `--emit-result` (`bool = false`), `--socket` (`string`) | Event-driven zero-polling wait barrier (defaults effectively to `all` when none of `--mode`/`--all`/`--any` is set). Positional: `job wait <id1> [<id2>...]`. |
| `job.cancel` | `frdc job cancel` | `--job-id*` (`string`), `--reason` (`string = 'cancelled'`), `--socket` (`string`) | Cancels cooperatively via `MSG_CANCEL_REQ` (Overwatch records `exit_code = 130` with `env/cancelled` on cancelled async jobs; Envelope v2 `src/engine/cancel.jl` throws `env/cancelled` with exit `6`). Positional: `job cancel <id>`. |
| `job.list` | `frdc job list` | `--status` (`string{queued,running,succeeded,failed,cancelled}`), `--agent-id` (`string`), `--limit` (`int = 100`, `min = 1`), `--socket` (`string`) | Lists active and recent Overwatch async jobs filtered by status and agent. |

All 12 operations have `upstream_fn = null`, `accepts_handle = false`, `produces_handle = false`, and `supports_plot = false`.[^src-core-handle][^src-jobs]

# Environment variables (all 38 `FRDC_*` variables)

| Variable | Scope | Default | Purpose |
|---|---|---|---|
| `FRDC_ACTIVE_OBJCACHE_DIR` | Internal | `driver-set` | Per-build LMDB objcache path exported by `frdc_driver.c` |
| `FRDC_AGENT_ID` | Runtime | `"default"` | Caller agent ID for DRR quotas and `.frdc-spill/<agent>/` |
| `FRDC_BLAS_THREADS` | Overwatch | `1` | `OPENBLAS_NUM_THREADS` per worker (`1..64`) |
| `FRDC_BUILD_GIT_SHA` | Build | `git rev-parse HEAD` | Override git commit SHA stamped into `share/frdc/build_info.json` during standalone builds |
| `FRDC_CACHE_DIR` | Runtime | OS cache dir | Override local directory for standalone `JULIA_OBJCACHE` |
| `FRDC_CACHE_MAX_MB` | Overwatch | `worker/8 (96..2048)` | Per-worker JLD2 LRU cache soft ceiling in MiB (`0..65536`) |
| `FRDC_CACHE_PACK` | Runtime | `share/frdc/cli_cache.bin` | Override path to `FRDCACHE v3` metadata pack |
| `FRDC_COMPRESS_SYSIMAGE` | Build | `true` | Enable sysimage compression in `build_release.jl` |
| `FRDC_CPU_TARGET` | Build | target default | Override Julia `--cpu-target` during sysimage build |
| `FRDC_DAEMON` | Runtime | `1` | Set `0`/`false` to bypass Overwatch/daemon IPC |
| `FRDC_DAEMON_START_TIMEOUT_MS` | Runtime | `15000` | Max ms wrapper waits for autostart socket (`100..120000`) |
| `FRDC_DATA_ROOT` | Runtime | unset | Confines all file, handle, plot, and script paths |
| `FRDC_ENGINE` | Runtime | sibling `frdc-engine` | Override path to Julia engine executable |
| `FRDC_FORMAT` | Runtime | `json` | Default output format override (`json\|ndjson\|csv\|text\|latex\|html`); explicit CLI flag wins |
| `FRDC_GC_THREADS` | Overwatch | profile-based | Override `JULIA_NUM_GC_THREADS` (`M` or `M,S`) |
| `FRDC_IDLE_SECONDS` | Overwatch | `1800` | Broker/daemon idle auto-shutdown TTL in seconds (`0` disables) |
| `FRDC_JULIA` | Runtime | `julia` | Julia binary path for dev shim / Windows source workers |
| `FRDC_MAX_OUTPUT_BYTES` | MCP | `65536` | Default MCP auto-spill byte cap (`0` disables; CLI unlimited) |
| `FRDC_MCP_CANCEL_ON_EOF` | MCP | `0` | Set `1`/`true` to cancel in-flight MCP calls on stdin EOF |
| `FRDC_MEMORY_LIMIT_MB` | Overwatch | auto-detected | Total Overwatch pool RAM budget in MiB (`min 1024`) |
| `FRDC_NO_AUTOSTART` | Runtime | `0` | Set `1`/`true` to forbid auto-spawning Overwatch/daemon |
| `FRDC_NUMA_PIN` | Overwatch | `auto` | Pin workers to NUMA nodes (`1`/`0`; auto when `numa>=2, w>=2`) |
| `FRDC_OBJCACHE` | Runtime | `1` | Set `0`/`false` to disable standalone LMDB `JULIA_OBJCACHE` |
| `FRDC_OKF_DIR` | Build | `unset` | Optional OKF (0.3) bundle directory ingested into `okf_concepts`/`okf_fts` by `gen_search_db.jl` |
| `FRDC_OVERWATCH` | Runtime | `1` | Set `0`/`false` to fall back to single-process daemon |
| `FRDC_OVERWATCH_DEBUG` | Overwatch | `0` | Set `1` for verbose Overwatch diagnostics on stderr |
| `FRDC_OVERWATCH_MANAGED` | Internal | `broker-set` | Tells `frdc_driver.c` Overwatch already tuned worker threads/heap |
| `FRDC_PRECOMPILE_WORKLOAD` | Build | `1` | Set `0`/`false` to skip pkgimage precompile workload |
| `FRDC_PROFILE` | Overwatch | `auto` | Force hardware profile: `tiny`, `small`, `medium`, or `large` |
| `FRDC_SEARCH_DB` | Runtime | `share/frdc/frdc_search.sqlite` | Override SQLite+FTS5 catalog path |
| `FRDC_SEARCH_LOG` | Runtime | unset | Opt-in local NDJSON file logging search queries |
| `FRDC_SOCKET` | Runtime | OS runtime dir | Override Unix socket or Windows Named Pipe path |
| `FRDC_SQLITE_LIB` | Runtime | `lib/libfrdc_sqlite.*` | Override shared `libfrdc_sqlite` library path |
| `FRDC_STATE_DIR` | Overwatch | OS state dir | Override directory for `journal.wal` and `results/*.json` |
| `FRDC_THREADS` | Runtime | `auto (<=4/8)` | Default Julia threads per worker |
| `FRDC_WORKERS` | Overwatch | `auto (1..16)` | Fixed Overwatch worker count override (`1..16`) |
| `FRDC_WORKER_MEM_BUDGET_MB` | Overwatch | auto-derived | Per-worker RAM budget for guardrails & distributed burst gate |
| `FRDC_WORKER_PIPE` | Internal | `broker-set` | Internal pipe/socket passed to `frdc __worker` |

[^docs-errors]

# Examples

```bash
# Inspect broker health and handle cache utilization
frdc daemon status
frdc cache stats

# Portable async submission, zero-polling wait, and result retrieval
frdc job submit --op estimate.multivariate.bvar --params '{"data":":denmark","lags":2,"n_draws":2000}' --save bvar.jld2
frdc job wait job_1a2b3c_1 --timeout-ms 60000 --emit-result
```

# See also

* [Model Context Protocol (MCP) Zero-Julia C99 Proxy, Topologies, Resources, and 64 KiB Auto-Spill](mcp-server.md) - Multiplexes up to 128 concurrent MCP calls over the same `FRDIPC v3` broker.
* [Parallel DAG v2 Arena Orchestrator and Cartesian, Zip, or Shifted-Halton Parameter Sweeps](dag-sweeps.md) - Uses Overwatch workers for `--shard broker` general-op sweeps.

[^docs-arch]: Friedman-cli Runtime Architecture
[^docs-orch]: Friedman-cli Orchestration Guide
[^docs-errors]: Friedman-cli Error Codes and Environment Variables
[^src-core-handle]: Friedman-cli core/daemon/cache handlers source
[^src-jobs]: Friedman-cli async job handlers source
[^src-ipc]: Friedman-cli FRDIPC v2/v3 framing source
[^c-hw-detect]: Overwatch hardware profile detection header
[^c-overwatch-core]: Overwatch broker core implementation
[^c-overwatch-jobs]: Overwatch async job WAL manager
[^c-sys-linux]: Overwatch Linux epoll/cgroup backend
[^c-sys-macos]: Overwatch macOS kqueue/posix_spawn backend
[^c-sys-win32]: Overwatch Windows IOCP Named Pipe backend
[^src-daemon-socket]: Friedman-cli standalone daemon socket probe source
[^src-file-locks]: Friedman-cli striped RWLock and stale lock pruner
[^c-thin]: C99 thin wrapper daemon and job CLI fastpaths
[^c-thin-h]: C99 thin wrapper version macro guards and error policy header
[^c-daemon-client]: C99 daemon IPC client error policy and version macros
[^tools-precompile-app]: Tracked Tier-A PackageCompiler precompile workload
[^tools-bench-release]: Release latency benchmark harness with estimator suite
