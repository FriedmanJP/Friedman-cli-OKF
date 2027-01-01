---
type: Feature
title: "Stationarity Codes, Reversible Transforms, and Rolling Operators"
description: "FRED stationarity transformation codes, composable and invertible DataTransform pipelines, calendar-safe lag, lead, difference, growth, cumulation, and ratio operators, and rolling-window statistics."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl
tags: [data, transforms, stationarity, tcode, rolling-stats, reversible-pipeline]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:34:43Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:02Z", method: "machine-confirmed" }
sources:
  - id: src-data-transform
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl
    title: "Friedman-cli src/pillars/data_transform.jl source"
  - id: src-data
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl
    title: "Friedman-cli src/pillars/data.jl source"
  - id: mem-data-filter
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/data/filter.jl
    title: "MacroEconometricModels.jl src/data/filter.jl (invert_transform)"
  - id: ref-ops-index
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/ops-index.md
    title: "Friedman-cli Operation Index reference"
  - id: src-bounds
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/registry/bounds.jl
    title: "Friedman-cli src/registry/bounds.jl source"
  - id: src-envelope
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/envelope.jl
    title: "Friedman-cli src/output/envelope.jl source"
---

Macroeconomic preparation in `frdc` separates one-shot FRED stationarity coding (`data.transform`, wrapping `apply_tcode` and `inverse_tcode` in `src/pillars/data.jl`) from stateful, JLD2-serializable `DataTransform` pipelines (`src/pillars/data_transform.jl`).[^src-data][^src-data-transform] Five fitting operations—`data.scale`, `data.demean`, `data.detrend`, `data.rebase`, and `data.transform-tcode`—capture a reversible `DataTransform` artifact alongside the transformed container via `--save-transform <path.jld2>` (or return the transform itself with `--return-transform`).[^src-data-transform] Stages combine via `data.compose-transforms`, apply forward out-of-sample without refitting via `data.apply-transform`, and unwind in exact reverse order via `data.invert-transform` on containers, matrices, forecast objects (14 supported types), or impulse responses (5 supported types, `--kind irf` vs `--kind levels`).[^src-data-transform][^ref-ops-index] Under `MacroEconometricModels` `v2.2.2`, `invert_transform` supports `tcode = 7` recovery (alongside cumulative `tcode` `2`, `3`, `5`, and `6`), `VECMForecast` difference reconstruction (directly from inverted levels and the stored tail anchor under cumulative `levels`, or reverse-stage scaling, detrending, and `irf` cumulation otherwise), and draw-based forecast/IRF interval recomputation (`_recompute_ci_from_draws_3d!`, `_recompute_ci_from_draws_4d!`, plus cross-horizon covariance propagation on `LPImpulseResponse` rather than cumsummed pointwise bounds).[^mem-data-filter]

Both `data.transform` (`--tcode`) and `data.transform-tcode` (`--tcodes`) implement the seven McCracken-Ng FRED transformation codes, reading stored container codes when omitted and falling back to first differences (`tcode = 2`) when log codes encounter non-positive observations unless `--strict` is set.[^src-data][^src-data-transform] For `data.transform --inverse`, `--x-prev` supplies initial level rows as a 1D or 2D JSON array on `TimeSeriesData` (1D reshapes to `n x 1` for univariate series, else `1 x n`) or a JSON group-keyed object on `PanelData`, whereas `data.transform-tcode` stores those level anchors directly inside the persisted `DataTransform` object.[^src-data][^src-data-transform]

Calendar-aware transformation operators—`data.lag`, `data.lead`, `data.diff`, `data.growth`, `data.cumulate`, `data.ratio`, `data.rolling-stats`, and `data.rolling-corr`—respect `--step auto` (coordinate/gap-aware) versus `--step unit` and panel entity boundaries so shifts, percentage/log/annualized/YoY growth rates, and rolling summaries never bridge temporal gaps or leak across entities.[^src-data-transform] `data.rolling-stats` restricts `--stat` strictly to named symbols (`mean`, `std`, `var`, `median`, `quantile`, `min`, `max`, `sum`, `iqr`) rather than arbitrary Julia closures, keeping CLI invocations declarative and deterministic.[^src-data-transform] In `frdc` v2.1.2, all 16 handle-taking ops here (`data.compose-transforms` takes `--transforms` instead) accept `--data` as a seamless alias for `--handle` (passing both throws `usage/conflicting-options`, exit `2`, `retryable = false`, `fixable_by_args = true`, with `[{"op": "remove", "path": "/params/data"}]`, `#451`), and non-finite outputs (such as leading `NaN`s from `lag`/`diff`/`growth`) serialize as RFC 8259 `null` with a 0-based `nonfinite` map (`#452`).[^src-bounds][^src-envelope]

## FRED stationarity codes (`tcode` 1..7)

| Code | Formula | Meaning |
|---|---|---|
| `1` | $x_t$ | Level (no transformation) |
| `2` | $\Delta x_t = x_t - x_{t-1}$ | First difference |
| `3` | $\Delta^2 x_t$ | Second difference |
| `4` | $\ln x_t$ | Natural logarithm |
| `5` | $\Delta \ln x_t$ | First difference of log |
| `6` | $\Delta^2 \ln x_t$ | Second difference of log |
| `7` | $\Delta(x_t / x_{t-1} - 1)$ | First difference of period percentage change |

# Operations and options

| Operation | CLI Command | Options (type, req/opt, default, choices/bounds) | Handle / Plot |
|---|---|---|---|
| [data.apply-transform](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl) | `frdc data apply-transform` | `--handle` (`handle`, req, container or matrix); `--transform` (`handle`, req, `DataTransform`). | Accepts/produces handle; plot supported. |
| [data.compose-transforms](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl) | `frdc data compose-transforms` | `--transforms` (`array_string`, req, ordered `DataTransform` handles). | Accepts/produces handle; no plot. |
| [data.cumulate](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl) | `frdc data cumulate` | `--handle` (`handle`, req, TS/Panel); `--op` (`symbol`, opt, `"sum"`, `sum`/`prod`/`log_return`); `--vars` (`array_string`, opt); `--skip-nan` (`bool`, opt, `true`); `--strict` (`bool`, opt, `false`); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`). | Accepts/produces handle; plot supported. |
| [data.demean](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl) | `frdc data demean` | `--handle` (`handle`, req); `--vars` (`array_string`, opt); `--exclude` (`array_string`, opt); `--skip-binary` (`bool`, opt, `true`); `--by-group` (`bool`, opt, `false`); `--by-time` (`bool`, opt, `false`); `--weights` (`array_float`, opt); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`); `--save-transform` (`path`, opt); `--return-transform` (`bool`, opt, `false`). | Accepts/produces handle; plot supported. |
| [data.detrend](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl) | `frdc data detrend` | `--handle` (`handle`, req, TS/Panel); `--degree` (`int`, opt, `1`, `>= 0`); `--breaks` (`array_string`, opt, indices or date labels); `--vars` (`array_string`, opt); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`); `--save-transform` (`path`, opt); `--return-transform` (`bool`, opt, `false`). | Accepts/produces handle; plot supported. |
| [data.diff](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl) | `frdc data diff` | `--handle` (`handle`, req, TS/Panel); `--lag` (`int`, opt, `1`, `>= 1`); `--order` (`int`, opt, `1`, `>= 1`); `--log-diff` (`bool`, opt, `false`); `--vars` (`array_string`, opt); `--step` (`symbol`, opt, `"auto"`, `auto`/`unit`); `--drop-na` (`bool`, opt, `false`); `--strict` (`bool`, opt, `false`); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`). | Accepts/produces handle; plot supported. |
| [data.growth](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl) | `frdc data growth` | `--handle` (`handle`, req, TS/Panel); `--growth-kind` (`symbol`, opt, `"pct"`, `log`/`pct`/`ann_log`/`ann_pct`/`yoy_log`/`yoy_pct`); `--span` (`int`, opt, `>= 1`); `--scale` (`float`, opt, `100`); `--annualize-factor` (`float`, opt, `> 0`); `--vars` (`array_string`, opt); `--step` (`symbol`, opt, `"auto"`, `auto`/`unit`); `--drop-na` (`bool`, opt, `false`); `--strict` (`bool`, opt, `false`); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`). | Accepts/produces handle; plot supported. |
| [data.invert-transform](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl) | `frdc data invert-transform` | `--handle` (`handle`, req, container/matrix/forecast/IRF); `--transform` (`handle`, req, `DataTransform`); `--kind` (`symbol`, opt, `"levels"`, `levels`/`irf`). | Accepts/produces handle; plot supported. |
| [data.lag](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl) | `frdc data lag` | `--handle` (`handle`, req, TS/Panel); `--lags` (`array_int`, opt, `[1]`); `--vars` (`array_string`, opt); `--step` (`symbol`, opt, `"auto"`, `auto`/`unit`); `--drop-na` (`bool`, opt, `false`); `--keep-original` (`bool`, opt, `false`); `--suffix` (`string`, opt); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`). | Accepts/produces handle; plot supported. |
| [data.lead](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl) | `frdc data lead` | `--handle` (`handle`, req, TS/Panel); `--leads` (`array_int`, opt, `[1]`); `--vars` (`array_string`, opt); `--step` (`symbol`, opt, `"auto"`, `auto`/`unit`); `--drop-na` (`bool`, opt, `false`); `--keep-original` (`bool`, opt, `false`); `--suffix` (`string`, opt); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`). | Accepts/produces handle; plot supported. |
| [data.ratio](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl) | `frdc data ratio` | `--handle` (`handle`, req); `--num` (`string`, req); `--den` (`string`, req); `--log-scale` (`bool`, opt, `false`); `--scale` (`float`, opt, `1`); `--name` (`string`, opt); `--append` (`bool`, opt, `true`); `--strict` (`bool`, opt, `false`); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). | Accepts/produces handle; plot supported. |
| [data.rebase](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl) | `frdc data rebase` | `--handle` (`handle`, req, TS/Panel); `--base` (`string`, req, index/period/date or `'start=>end'`); `--base-end` (`string`, opt); `--base-value` (`float`, opt, `100`, `> 0`); `--vars` (`array_string`, opt); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`); `--save-transform` (`path`, opt); `--return-transform` (`bool`, opt, `false`). | Accepts/produces handle; plot supported. |
| [data.rolling-corr](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl) | `frdc data rolling-corr` | `--handle` (`handle`, req, TS/Panel); `--var1` (`string`, req); `--var2` (`string`, req); `--window` (`int`, req, `>= 2`); `--min-obs` (`int`, opt, `>= 2`, default `window`); `--align` (`symbol`, opt, `"right"`, `right`/`center`); `--name` (`string`, opt); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`). | Accepts/produces handle; plot supported. |
| [data.rolling-stats](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl) | `frdc data rolling-stats` | `--handle` (`handle`, req, TS/Panel); `--window` (`int`, req, `>= 1`); `--stat` (`symbol`, opt, `"mean"`, `mean`/`std`/`var`/`median`/`quantile`/`min`/`max`/`sum`/`iqr`); `--quantile` (`float`, opt, `0.5`, `[0, 1]`); `--min-obs` (`int`, opt, `>= 1`, default `window`); `--align` (`symbol`, opt, `"right"`, `right`/`center`); `--vars` (`array_string`, opt); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`). | Accepts/produces handle; plot supported. |
| [data.scale](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl) | `frdc data scale` | `--handle` (`handle`, req); `--method` (`symbol`, opt, `"zscore"`, `zscore`/`demean`/`minmax`/`iqr`/`mad`); `--vars` (`array_string`, opt); `--exclude` (`array_string`, opt); `--skip-binary` (`bool`, opt, `true`); `--by-group` (`bool`, opt, `false`); `--by-time` (`bool`, opt, `false`); `--weights` (`array_float`, opt); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`); `--save-transform` (`path`, opt); `--return-transform` (`bool`, opt, `false`). | Accepts/produces handle; plot supported. |
| [data.transform](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl) | `frdc data transform` | `--handle` (`handle`, req, TS/Panel); `--tcode` (`array_int`, opt, single `1..7` or per-variable list; omit for stored tcodes); `--inverse` (`bool`, opt, `false`); `--x-prev` (`json`, opt, initial rows for inverse diff codes); `--strict` (`bool`, opt, `false`); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`). | Accepts/produces handle; plot supported. |
| [data.transform-tcode](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_transform.jl) | `frdc data transform-tcode` | `--handle` (`handle`, req, TS/Panel); `--tcodes` (`array_int`, opt, single code or per-variable list); `--strict` (`bool`, opt, `false`); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`); `--save-transform` (`path`, opt); `--return-transform` (`bool`, opt, `false`). | Accepts/produces handle; plot supported. |

# Examples

```bash
# Reversible FRED-QD tcode + z-score standardization pipeline
frdc --save qd_tc.jld2 data transform-tcode --handle :fred_qd --save-transform tr_tc.jld2
frdc --save qd_z.jld2 data scale --handle qd_tc.jld2 --method zscore --save-transform tr_z.jld2
frdc --save tr_pipe.jld2 data compose-transforms --transforms tr_tc.jld2,tr_z.jld2
frdc --save qd_roundtrip.jld2 data invert-transform --handle qd_z.jld2 --transform tr_pipe.jld2 --kind levels

# Annualized QoQ log growth and 12-period rolling volatility / correlation
frdc --save gdp_g.jld2 data growth --handle :denmark --growth-kind ann_log --vars LRM,LRY --drop-na
frdc data rolling-stats --handle gdp_g.jld2 --window 8 --stat std --align right
frdc data rolling-corr --handle :denmark --var1 LRM --var2 LRY --window 12
```

# See also

* [Container Inspection, Validation, Filtering, and Feature Engineering](wrangling.md) - drop missing rows and select columns before scaling or differencing.
* [Mixed-Frequency Aggregation, Disaggregation, and Ragged-Edge Alignment](frequency.md) - align and balance calendars prior to `data.transform-tcode`.
* [Trend-Cycle Filters and Seasonal Adjustment](../timeseries/filters.md) - HP, Hamilton, Baxter-King, Beveridge-Nelson, and X-13 cyclical decomposition.
* [Unit Root and Stationarity Tests](../teststat/unit-root.md) - verify whether transformed series reject unit roots before VAR/ARIMA fitting.
* [Innovation Accounting, Forecasting, and Scenario Analysis](../multivariate/innovation-forecast.md) - produce forecast and IRF handles compatible with `data.invert-transform`.

[^src-data-transform]: Friedman-cli src/pillars/data_transform.jl source
[^src-data]: Friedman-cli src/pillars/data.jl source
[^mem-data-filter]: MacroEconometricModels.jl src/data/filter.jl (invert_transform)
[^ref-ops-index]: Friedman-cli Operation Index reference
[^src-bounds]: Friedman-cli src/registry/bounds.jl source
[^src-envelope]: Friedman-cli src/output/envelope.jl source
