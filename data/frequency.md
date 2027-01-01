---
type: Feature
title: "Mixed-Frequency Aggregation, Disaggregation, and Ragged-Edge Alignment"
description: "Calendar aggregation, Denton, Chow-Lin, Fernandez, and Litterman temporal disaggregation, multi-series calendar alignment, ragged-edge diagnostics and trimming, balanced-core extraction, and horizon padding."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_frequency.jl
tags: [data, frequency, disaggregation, aggregation, alignment, ragged-edge]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:34:43Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:02Z", method: "machine-confirmed" }
sources:
  - id: src-data-frequency
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_frequency.jl
    title: "Friedman-cli src/pillars/data_frequency.jl source"
  - id: ref-ops-index
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/ops-index.md
    title: "Friedman-cli Operation Index reference"
  - id: src-bounds
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/registry/bounds.jl
    title: "Friedman-cli src/registry/bounds.jl source"
  - id: src-envelope
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/envelope.jl
    title: "Friedman-cli src/output/envelope.jl source"
  - id: src-parser
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/cli/parser.jl
    title: "Friedman-cli src/cli/parser.jl source"
---

Macroeconomic releases arrive asynchronously across daily, weekly, monthly, quarterly, semiannual, and yearly calendars, so `src/pillars/data_frequency.jl` exposes seven pure-calendar conversion and alignment operations.[^src-data-frequency] `data.aggregate-freq` rolls `TimeSeriesData` or `PanelData` down to a coarser `--target` calendar bucket using either a single rule (`mean`, `sum`, `last`, `first`, `median`, `min`, `max`), a JSON array aligned to variable order, or a JSON object mapping variable names to rules, dropping partial buckets by default (`--complete-only`).[^src-data-frequency] In the opposite direction, `data.disaggregate-freq` maps low-frequency `TimeSeriesData` onto a higher `--target` grid under exact linear aggregation constraints (`sum`, `mean`, `last`, `first`) using indicator-free `denton_cholette` / `denton` smoothing or indicator-guided `chow_lin`, `fernandez`, and `litterman` GLS regressions with optional AR(1) override `--rho` in `(-1, 1)`.[^src-data-frequency][^ref-ops-index]

`data.align` merges multiple `TimeSeriesData` handles onto a shared calendar grid with `--join` (`outer`, `inner`, `left`, `right`), optional `--target-frequency`, `--low-freq-anchor` (`end` or `start`) for embedding coarser series into higher-frequency grids, and automatic duplicate-name suffixing (`--rename-duplicates`).[^src-data-frequency] This directly feeds [nowcasting and dynamic factor](../multivariate/nowcast.md) and [mixed-frequency MIDAS/ARDL](../timeseries/ardl-midas.md) workflows without external spreadsheet alignment.[^ref-ops-index]

Before invoking estimators sensitive to unbalanced endpoints, `data.ragged-edge` computes a `RaggedEdgeSummary` reporting leading pre-inception spans, interior holes, and trailing publication lags per variable.[^src-data-frequency] Practitioners then either trim outer incomplete periods with `data.trim-ragged-edge` (`all_missing` keeps any period with at least one finite observation; `balanced_core` strips leading/trailing rows until all selected `--vars` are finite), isolate the longest uninterrupted interior block with `data.extract-balanced`, or extend calendar dates and `time_index` forward by `--horizon` trailing `NaN` rows with `data.pad-horizon` prior to [imputation](missing.md) or scenario staging.[^src-data-frequency] In `frdc` v2.1.2, the 6 handle-taking ops here (`data.aggregate-freq`, `data.disaggregate-freq`, `data.extract-balanced`, `data.pad-horizon`, `data.ragged-edge`, `data.trim-ragged-edge`; `data.align` takes `--handles`) accept `--data` as a seamless alias for `--handle` (passing both throws `usage/conflicting-options`, exit `2`, `retryable = false`, `fixable_by_args = true`, with `[{"op": "remove", "path": "/params/data"}]`, `#451`), and trailing `NaN` or non-finite cells serialize as RFC 8259 `null` paired with a 0-based `nonfinite` map (`#452`; `frdc data list` routes to `data.example --list`, `#453`).[^src-bounds][^src-envelope][^src-parser]

# Operations and options

| Operation | CLI Command | Options (type, req/opt, default, choices/bounds) | Handle / Plot |
|---|---|---|---|
| [data.aggregate-freq](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_frequency.jl) | `frdc data aggregate-freq` | `--handle` (`handle`, req, TS/Panel); `--target` (`symbol`, req, `daily`/`weekly`/`monthly`/`quarterly`/`semiannual`/`yearly`); `--agg` (`string`, opt, `"mean"`, symbol `mean`/`sum`/`last`/`first`/`median`/`min`/`max`, JSON array, or JSON object); `--complete-only` (`bool`, opt, `true`); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`). | Accepts/produces handle; plot supported. |
| [data.align](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_frequency.jl) | `frdc data align` | `--handles` (`array_string`, req, ordered `TimeSeriesData` handles); `--join` (`symbol`, opt, `"outer"`, `outer`/`inner`/`left`/`right`); `--target-frequency` (`symbol`, opt, `daily`/`weekly`/`monthly`/`quarterly`/`semiannual`/`yearly`); `--low-freq-anchor` (`symbol`, opt, `"end"`, `end`/`start`); `--rename-duplicates` (`bool`, opt, `true`). | Accepts/produces handle; plot supported. |
| [data.disaggregate-freq](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_frequency.jl) | `frdc data disaggregate-freq` | `--handle` (`handle`, req, low-freq TS); `--target` (`symbol`, req, `daily`/`weekly`/`monthly`/`quarterly`/`semiannual`/`yearly`); `--indicators` (`handle`, opt, high-freq indicator TS); `--method` (`symbol`, opt, `"denton_cholette"`, `denton_cholette`/`denton`/`chow_lin`/`fernandez`/`litterman`); `--conversion` (`symbol`, opt, `"sum"`, `sum`/`mean`/`last`/`first`); `--rho` (`float`, opt, `(-1, 1)`); `--include-intercept` (`bool`, opt, `true`). | Accepts/produces handle; plot supported. |
| [data.extract-balanced](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_frequency.jl) | `frdc data extract-balanced` | `--handle` (`handle`, req, TS); `--vars` (`array_string`, opt). Upstream: `extract_balanced`. | Accepts/produces handle; plot supported. |
| [data.pad-horizon](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_frequency.jl) | `frdc data pad-horizon` | `--handle` (`handle`, req, TS); `--horizon` (`int`, req, `>= 0`). Upstream: `pad_horizon`. | Accepts/produces handle; plot supported. |
| [data.ragged-edge](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_frequency.jl) | `frdc data ragged-edge` | `--handle` (`handle`, req, TS). Upstream: `inspect_ragged_edge`. | Accepts/produces handle; no plot. |
| [data.trim-ragged-edge](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_frequency.jl) | `frdc data trim-ragged-edge` | `--handle` (`handle`, req, TS); `--mode` (`symbol`, opt, `"balanced_core"`, `all_missing`/`balanced_core`); `--vars` (`array_string`, opt). Upstream: `trim_ragged_edge`. | Accepts/produces handle; plot supported. |

# Examples

```bash
# Aggregate monthly FRED-MD to quarterly means and inspect FRED-MD ragged edge
frdc --save fred_q.jld2 data aggregate-freq --handle :fred_md --target quarterly --agg mean --complete-only
frdc data ragged-edge --handle :fred_md
frdc --save fred_core.jld2 data extract-balanced --handle :fred_md --vars INDPRO,UNRATE,CPIAUCSL

# Disaggregate quarterly real GDP to monthly via Denton-Cholette and align with daily FX
frdc --save gdp_m.jld2 data disaggregate-freq --handle :us_nsa_q --target monthly --method denton_cholette --conversion sum
frdc --save macro_aligned.jld2 data align --handles :fred_md,gdp_m.jld2 --join outer --low-freq-anchor end
frdc --save gdp_pad.jld2 data pad-horizon --handle :us_nsa_q --horizon 4
```

# See also

* [Dataset Loading, Export, Simulation, and Analytic Truths](io.md) - ingest raw time series with explicit `--frequency` and `--date-col`.
* [Stationarity Codes, Reversible Transforms, and Rolling Operators](transforms.md) - transform aligned containers to stationarity.
* [Missing-Data Diagnostics, Single Imputation, and Rubin Multiple Imputation](missing.md) - fill trailing ragged-edge cells via DFM or Kalman smoothing.
* [Dynamic Factor Models and Real-Time Nowcasting](../multivariate/nowcast.md) - estimate mixed-frequency nowcasts on ragged-edge panels.
* [ARDL, NARDL, and MIDAS Regression](../timeseries/ardl-midas.md) - model mixed-frequency regressions directly without pre-aggregation.

[^src-data-frequency]: Friedman-cli src/pillars/data_frequency.jl source
[^ref-ops-index]: Friedman-cli Operation Index reference
[^src-bounds]: Friedman-cli src/registry/bounds.jl source
[^src-envelope]: Friedman-cli src/output/envelope.jl source
[^src-parser]: Friedman-cli src/cli/parser.jl source
