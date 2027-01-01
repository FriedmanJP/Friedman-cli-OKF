---
type: Package
title: "Friedman-cli (frdc)"
description: "Agent-first econometric and structural-macro CLI/MCP runtime (frdc v2.1.2) over MacroEconometricModels.jl v2.2.3 with 461 operations, pure JLD2 v2 handles, SQLite+FTS5 discovery, FRDIPC v3 Overwatch pooling, and DAG orchestration."
resource: https://github.com/FriedmanJP/Friedman-cli/tree/280424bc
tags: [friedman-cli, frdc, macroeconometrics, cli, mcp, dag, jld2, overwatch, sqlite-fts5]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:31Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:20Z", method: "machine-confirmed" }
sources:
  - id: upstream-repo
    resource: https://github.com/FriedmanJP/Friedman-cli/tree/280424bc
    title: "Friedman-cli v2.1.2 repository"
  - id: upstream-readme
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/README.md
    title: "Friedman-cli v2.1.2 README"
  - id: upstream-project
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/Project.toml
    title: "Friedman-cli v2.1.2 Project.toml"
  - id: upstream-agents
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/AGENTS.md
    title: "Friedman-cli v2.1.2 AGENTS.md"
  - id: upstream-changelog
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/CHANGELOG.md
    title: "Friedman-cli v2.1.2 CHANGELOG.md"
  - id: docs-arch
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/internals/architecture.md
    title: "Friedman-cli Runtime Architecture"
  - id: docs-contract
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/agent-contract.md
    title: "Friedman-cli Agent Contract"
  - id: docs-orch
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/orchestration.md
    title: "Friedman-cli Orchestration Guide"
  - id: docs-index
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/index.md
    title: "Friedman-cli Documentation Index"
  - id: mems-repo
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/tree/fe75bc63
    title: "MacroEconometricModels.jl v2.2.3 repository"
---

`Friedman-cli` (`frdc` version `2.1.2`, commit `280424bc`) is an agent-first econometric and structural-macro CLI and Model Context Protocol (MCP) runtime built over [`MacroEconometricModels.jl`](https://github.com/FriedmanJP/MacroEconometricModels.jl/tree/fe75bc63) (`=2.2.3`, commit `fe75bc63`, Julia `1.13+`).[^upstream-repo][^upstream-project][^mems-repo] Licensed under `GPL-3.0-only` with strictly **four** non-stdlib `[deps]` (`MacroEconometricModels`, `JLD2`, `JSON3`, and `Tables`; zero `Distributed` and zero MKL via `[FFTW] provider = "fftw"`), it exposes **461** deterministic operations (`443` domain + `18` control) backed by pure JLD2 v2 handle archives, `build_info.json` + SHA-256 `ReproManifest` provenance, tri-backend reporting, and headless 348-type plotting.[^upstream-readme][^upstream-project][^docs-arch]

# 12-Pillar Registry and Architecture

Every operation belongs to one of 12 pillars mapped to a 12-bit `--pillars` mask (`0x0FFF` enables all 461 operations; `control` `0x0800` is always active).[^docs-index]

| Bit | Pillar | Ops | Scope |
|---|---|---|---|
| `0x0001` | `core` | `8` | JLD2 v2 handle inspection, keys, show, compare, manifests, reproduction, and script export |
| `0x0002` | `math` | `9` | HAC/LRV covariance, robust SEs, Conley spatial-HAC, wild cluster bootstrap, matrix utilities |
| `0x0004` | `data` | `66` | 23 built-in datasets, CSV/JSON I/O, FRED tcodes, 36 DGPs, panel ops, outliers, and imputation |
| `0x0008` | `timeseries` | `56` | ARMA/ARIMA/SARIMA/ARFIMA, ARDL/MIDAS, filters/X-13, spectral, state-space, GARCH/SV, MGARCH, regimes |
| `0x0010` | `multivariate` | `83` | VAR/QVAR/BVAR/TVP-VAR/MF-VAR, VECM, PVAR/SVARMA, 28 SVAR IDs, LP, factors/FAVAR, nowcasting, IRF/FEVD/HD |
| `0x0020` | `regression` | `45` | OLS/WLS/penalized, IV/GMM/SMM/SUR/3SLS, quantile/robust/LDV, discrete/count, panel, DiD/RDD, nonparametrics |
| `0x0040` | `teststat` | `111` | Unit-root, cointegration, structural breaks, panel UR/coint, diagnostics, IV/pre-trend, forecast/SVAR tests |
| `0x0080` | `structural` | `38` | 33 models + 15 blocks (48 total), zero-eval `@model`/`@block`/`@agent` DSL, 16 solvers, 10 estimators, OPP |
| `0x0100` | `io` | `24` | Leontief/Ghosh multipliers, price dual, RAS/GRAS, linkages, SDA, footprints, GVC, Baqaee-Farhi networks |
| `0x0200` | `reporting` | `2` | Polymorphic tri-backend `report` (`text`/`latex`/`html`) and `report.refs` citations |
| `0x0400` | `plotting` | `1` | Headless SVG/PNG/PDF/HTML plotting (`--describe`, `--var-labels`, `--batch`) |
| `0x0800` | `control` | `18` | `schema`, `skill.*`, `run` (DAG v2), `sweep`, `job.*`, `serve` (MCP), `daemon.*`, `cache.*` |

Two operations from the `teststat` pillar (`test.mcar`, `test.wald-mi`) are grouped under the `data/missing` OKF concept alongside missing-data imputation because they test missing-data mechanisms and Rubin-pooled hypotheses; all 461 operations appear across the 54 `Feature` concepts below.

## CLI Grammar, Envelope v2, and Self-Healing

- **Long-only invocation**: `frdc [leading globals] <op (1..3 tokens | dot-ID)> [op flags | --params '{...}'|@file|-] [trailing globals]`. Short flags (`-f`, `-v`, `-h`) fail with `usage/short-flag-unsupported` (exit `2`); negative numbers (`-1`, `-.25`) parse as values; booleans support `--no-<flag>`.[^docs-contract]
- **Shadowing & aliases**: Trailing op flags shadow 13 globals (`--vars`, `--horizons`, `--view`, `--seed`, `--shocks`, `--agent-id`, `--max-rows`, `--format`, `--conditions`, `--params`, `--save`, `--budget-wall-ms`, `--budget-ram-mb`). Place colliding globals before `<op>` or use the 7 collision-free aliases (`--out-format`, `--slice-horizons`, `--slice-shocks`, `--slice-vars`, `--slice-view`, `--slice-max-rows`, `--caller-agent-id`) anywhere.[^upstream-agents][^docs-contract]
- **Envelope v2 & RFC 6902 loop**: `--format json` (default, overridable via `FRDC_FORMAT`) emits one Draft 2020-12 Envelope v2 object (`schema_version = 2`) with columnar tables (RFC 8259 `null` for non-finite floats paired with a 0-based `nonfinite` map, and NDJSON `_nonfinite`), optional `conf_level`/`band_type`/`crit_value` and `meta.test_metadata`, task-scoped `@warn` routed into `warnings[]`, exit codes `0..6` (plus C99 `SIGINT` `130`), **183** canonical error codes, and **38** `FRDC_*` environment variables. Retry identical calls only on transient `env/*` `retryable == true`; when `fixable_by_args == true`, apply `error.suggested_patch` (`add`/`remove`/`replace`/`move` on `/params/...` or `/op`) or inspect `error.schema_ref` (`frdc://schema/<op_id>` or `frdc://docs/quickref`).[^docs-contract][^upstream-changelog]
- **`v2.1.2` / `MEM v2.2.3` highlights (`#446`–`#455`)**: Fail-closed `ci_method`/enum validation (`#446`), pre-fit `cond(X) > 1e7` & `omitted` guards plus `@warn -> warnings[]` (`#447`), `meta.test_metadata` incl. Cheung–Lai/MacKinnon and Staiger–Stock `F = 10` (`#448`), 28-type `_report_supports_conf_level` `68%` CI parity & multi-view `MSModel`/model tables (`#449`), `DIDResult` `band_type`/`crit_value`/`--cband`/`--aggregate` & CS-DiD omitted `NaN` stripping (`#450`), `--data` alias on `81` `data.*`/`io.*` ops (`#451`), RFC 8259 `null` + `nonfinite`/`_nonfinite` (`#452`), 1-to-1 `error_policy` + `data list` flag-token search boost (`#453`), `share/frdc/build_info.json` + stamped JLD2 headers & C99 version macro guards (`#454`), and Tier-A `tools/precompile_app.jl` + `bench_release.py` estimator budgets (`#455`).[^upstream-changelog]

## Pure C99 Thin Wrapper, SQLite+FTS5, and Overwatch Broker

- **Sub-10 ms fast path (`FRDCACHE v3`)**: `bin/frdc` (pure C99 using `yyjson` and `miniz_tinfl`) lazily validates the 48-byte little-endian `FRDCACHE v3` metadata pack (`share/frdc/cli_cache.bin`, CRC-32 + RFC-1950 zlib). `--version`, `daemon.*`/`job.*`, and `schema --search`/`--concept` skip pack loading (`< 1 ms` to `~2–3 ms`; JSON `schema --search` streams straight to stdout without `yyjson` re-serialization), while Depth 0–2 `schema`, `--help`, and `skill` answer with zero Julia startup (`< 10 ms`).[^docs-arch]
- **SQLite `3.55.0` FTS5 discovery**: One shared C ABI engine (`search_sqlite.c` + amalgamated `sqlite3.c`, statically linked into `bin/frdc` and built as `libfrdc_sqlite.{so,dylib,dll}` for Julia) queries `share/frdc/frdc_search.sqlite` (`52` concepts, `461` operations, `105` workflow edges, acronym/`virtual_op`/`param_choice` aliases, and optional Tier-3 OKF v0.3 `okf_concepts`/`okf_fts` cards) for `frdc schema --search` (`--okf`), `frdc schema --concept`, and virtual-ID self-healing.[^docs-arch]
- **Zero-GC Overwatch 3-lane worker broker**: `bin/frdc __overwatch` manages an elastic pool of concurrent Julia workers (`bin/frdc-engine __worker`, `OPENBLAS_NUM_THREADS=1`, `JULIA_OBJCACHE=0`) over big-endian 24-byte `FRDIPC v3` (16-byte `v2` compat) using `epoll` (Linux), `kqueue` (macOS), or IOCP Named Pipes (Windows), 4-lane (`L0` in-broker + `L1`/`L2`/`L3` DRR) queues, AIMD concurrency control, 5-tier hysteretic real-RSS governance (`T0`–`T4`), and an async-only NDJSON WAL (`journal.wal`).[^docs-arch]
- **Zero-Julia MCP proxy**: `frdc serve --mcp` implements JSON-RPC 2.0 (`2024-11-05`) with up to `128` concurrent out-of-order streams, `< 2 ms` in-process `initialize`/`tools/list`/`resources/*` (4 `frdc://docs/*` URIs plus `frdc://schema/{op_id}` and `frdc://okf/{concept_id}` templates)/`frdc_discover`/`frdc_schema`, `64 KiB` auto-spill into `.frdc-spill/<agent>/`, and orthogonal `--mode` (`minimal` `6`, `all` `18` / `5+k`, `flat` `<= 64`, validated eagerly at startup) × `--pillars` scoping.[^docs-orch][^docs-arch]

# Domain map

| Domain | Concepts (Ops) | Lead Concepts & Scope |
|---|---|---|
| Data Architecture | `7` (`68`) | [Dataset I/O, simulation & truths](data/io.md), [wrangling & features](data/wrangling.md), [tcodes & reversible transforms](data/transforms.md), [mixed-frequency alignment](data/frequency.md), [panel operators](data/panel-ops.md), [outlier cleaning](data/outliers.md), and [missing-data & Rubin MI](data/missing.md) |
| Univariate Time Series | `7` (`56`) | [ARIMA/SARIMA/ARFIMA](timeseries/arima.md), [ARDL/NARDL/MIDAS/cointreg](timeseries/ardl-midas.md), [trend-cycle & X-13 filters](timeseries/filters.md), [spectral analysis](timeseries/spectral.md), [state-space & TVP-reg](timeseries/statespace.md), [ARCH/GARCH/SV volatility](timeseries/volatility.md), and [MGARCH & nonlinear regimes](timeseries/mgarch-nonlinear.md) |
| Multivariate Time Series | `10` (`83`) | [VAR/QVAR](multivariate/var.md), [BVAR/TVP-VAR/MF-VAR](multivariate/bvar.md), [Panel VAR & SVARMA](multivariate/pvar-svarma.md), [VECM/SVEC](multivariate/vecm.md), [economic SVAR](multivariate/svar-economic.md), [statistical SVAR](multivariate/svar-statistical.md), [Local Projections](multivariate/local-projections.md), [factors & FAVAR](multivariate/factors.md), [nowcasting & news](multivariate/nowcast.md), and [IRF/FEVD/HD/forecast/GaR](multivariate/innovation-forecast.md) |
| Regression Econometrics | `7` (`45`) | [OLS/WLS & penalized](regression/linear-penalized.md), [IV/GMM/SMM/SUR/3SLS](regression/iv-gmm-systems.md), [quantile/robust/LDV](regression/censored-robust.md), [discrete choice & count](regression/discrete-count.md), [panel estimators](regression/panel.md), [DiD/event-study/RDD](regression/causal-did-rdd.md), and [nonparametrics & diagnostics](regression/nonparametric-diagnostics.md) |
| Hypothesis Testing | `7` (`109`) | [Unit-root & bubble tests](teststat/unit-root.md), [cointegration & VECM tests](teststat/cointegration.md), [structural breaks](teststat/structural-breaks.md), [panel UR/coint/CD tests](teststat/panel-tests.md), [residual diagnostics](teststat/diagnostics.md), [IV/spec/pre-trend tests](teststat/specification-iv.md), and [forecast & SVAR tests](teststat/forecast-svar-tests.md) |
| Structural Macroeconomics | `5` (`38`) | [Presets, DSL & priors](structural/models-dsl.md), [equilibrium solvers](structural/solvers.md), [estimation & diagnostics](structural/estimation-diagnostics.md), [HA, asset pricing & sovereign default](structural/ha-sovereign-finance.md), and [policy counterfactuals](structural/policy-counterfactuals.md) |
| Input-Output Economics | `3` (`24`) | [Classical Leontief/Ghosh & SDA](io/classical.md), [MRIO, RAS & environmental](io/mrio-environmental.md), and [Baqaee-Farhi production networks](io/production-networks.md) |
| Runtime Infrastructure | `8` (`38`) | [CLI grammar & Envelope v2](infrastructure/cli-grammar-envelope.md), [discovery, SQLite & skills](infrastructure/discovery-sqlite-skills.md), [Overwatch, daemon & jobs](infrastructure/overwatch-daemon-jobs.md), [DAG v2 & sweeps](infrastructure/dag-sweeps.md), [MCP server proxy](infrastructure/mcp-server.md), [handles & ReproManifests](infrastructure/handles-reproducibility.md), [math kernels](infrastructure/math-kernels.md), and [reporting & plotting](infrastructure/reporting-plotting.md) |

# Platform installation

Pre-built binaries are distributed per platform as follows:[^upstream-readme][^upstream-changelog]

| Platform | Distribution Channel | Install Command / Notes |
|---|---|---|
| **Windows (`x64` & `ARM64`)** | Microsoft Store **exclusively** (`9NBBQSNP6W44`) | `winget install 9NBBQSNP6W44 --source msstore` (`install.ps1` and standalone GitHub Release `.zip`/sideload `.msix` packages are retired; `ARM64` ships a native `0xAA64` `frdc.exe` with a Prism-emulated `x64` engine) |
| **Linux (`x86_64` & `ARM64`)** | GitHub Releases (`.tar.gz`) | `curl -fsSL https://raw.githubusercontent.com/FriedmanJP/Friedman-cli/master/install.sh \| bash` (installs to `~/.frdc` and `~/.local/bin/frdc`) |
| **macOS (`arm64` / source)** | Build from source (Julia `1.13+`) | Pre-built macOS binaries are not distributed; compile the C99 thin wrapper via `julia --project tools/build_thin_wrapper.jl --output-dir build/dev-wrapper` (or full local app via `julia build_release.jl`) |

# Examples

```bash
# 1. Zero-Julia progressive discovery
frdc schema
frdc schema --search "local projection"
frdc schema --op estimate.multivariate.var

# 2. VAR(2) + leading --horizons slice on IRF + headless SVG plot
frdc estimate multivariate var --data :denmark --cols LRM,LRY,IBO,IDE --lags 2 --save ws.jld2#var2
frdc --horizons 0,1,4,8,12 irf --handle ws.jld2#var2 --horizons 20 --method cholesky --save ws.jld2#irf --save-plot irf.svg

# 3. Single-shot parallel DAG v2 (VAR -> IRF + Forecast in parallel)
frdc run '{"schema_version":2,"seed":42,"nodes":[{"id":"fit","op":"estimate.multivariate.var","params":{"data":":denmark","cols":["LRM","LRY","IBO","IDE"],"lags":2},"persist":"ws.jld2#var2","emit":false},{"id":"irf","op":"irf","params":{"handle":"$fit","horizons":20,"method":"cholesky"},"plot":"irf.svg","emit":{"horizons":[0,1,4,8,12]}},{"id":"fc","op":"forecast.run","params":{"handle":"$fit","horizons":8},"report":"latex"}]}'

# 4. Inspect handle metadata & export standalone Julia replication script
frdc handle info --handle ws.jld2#var2
frdc handle export-script --handle ws.jld2#var2 --out replicate_var2.jl
```

[^upstream-repo]: Friedman-cli v2.1.2 repository
[^upstream-readme]: Friedman-cli v2.1.2 README
[^upstream-project]: Friedman-cli v2.1.2 Project.toml
[^upstream-agents]: Friedman-cli v2.1.2 AGENTS.md
[^upstream-changelog]: Friedman-cli v2.1.2 CHANGELOG.md
[^docs-arch]: Friedman-cli Runtime Architecture
[^docs-contract]: Friedman-cli Agent Contract
[^docs-orch]: Friedman-cli Orchestration Guide
[^docs-index]: Friedman-cli Documentation Index
[^mems-repo]: MacroEconometricModels.jl v2.2.3 repository
