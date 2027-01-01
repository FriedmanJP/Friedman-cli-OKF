---
type: Feature
title: "Longitudinal Panel Balancing, Projections, Collapse, and Event-Time Builders"
description: "Panel and time-series balancing via DFM Kalman smoothing or alignment, within/between/FOD projections, Mundlak means, multi-axis collapse, entity-safe shifts, slicing, and staggered event-study builders."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_panel_ops.jl
tags: [data, panel, longitudinal, fixed-effects, event-study, balancing]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:34:43Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:02Z", method: "machine-confirmed" }
sources:
  - id: src-data-panel-ops
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_panel_ops.jl
    title: "Friedman-cli src/pillars/data_panel_ops.jl source"
  - id: src-data
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl
    title: "Friedman-cli src/pillars/data.jl source"
  - id: src-container-hints
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/io/container_hints.jl
    title: "Friedman-cli src/io/container_hints.jl source"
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

Longitudinal workflows in `frdc` combine balancing and entity-safe shift primitives in `src/pillars/data.jl` with eight projection, aggregation, and event-study operators in `src/pillars/data_panel_ops.jl`.[^src-data][^src-data-panel-ops] `data.panel.summary` reports entity counts, balance status, period bounds, and cohort structure, while `data.balance` dispatches according to container kind: on `PanelData` it invokes `balance_panel` across five strategies (`dfm` with `--scope global|within_entity`, `intersect`, `inner`, `complete_groups`, or `pad_nan`, optional `--window` and `--min-periods`), whereas on `TimeSeriesData` it invokes `balance_series` and accepts `--method dfm` exclusively (forwarding only `method`, `r`, `p`, and `preserve_binary`; `scope`, `window`, `min_periods`, `tol`, and `max_iter` apply only to `PanelData`).[^src-data] Within-entity `data.panel.lag`, `data.panel.lead`, and `data.panel.diff` prevent cross-entity contamination and honor `--step unit` (exact `time_id +/- k`, the default) versus cadence- and gap-aware `--step auto`; note that `lag`/`lead` accept `--order >= 0` while `diff` requires `--order >= 1`.[^src-data] In `frdc` v2.1.1 (`MacroEconometricModels` `v2.2.2`), `load_panel_input` preserves calendar-step `time_id` spacing matching `MEM.xtset` (for example, `2020Q1, 2020Q2, 2020Q4 -> [1, 2, 4]`) and sorts rows chronologically by `(group_id, time_id)`, so panel lag, lead, diff, growth, rolling, and within operators enforce calendar-step gap adjacency rather than falsely bridging across missing periods.[^src-container-hints]

Fixed-effects and cross-sectional projections transform `PanelData` cleanly for [panel regression](../regression/panel.md) and [panel unit-root/cointegration tests](../teststat/panel-tests.md): `data.panel.within` applies `group`, `time`, or iterative `twoway` demeaning (with optional `--weights` column selector or JSON array, `--tol`, and `--max-iter`), `data.panel.between` collapses entity means into a `CrossSectionData` handle, `data.panel.fod` computes Arellano-Bover (1995) forward orthogonal deviations, and `data.panel.mundlak` appends entity-level Mundlak/Chamberlain means with `--prefix` for correlated random effects.[^src-data-panel-ops] `data.panel.slice` extracts a single `--period` as `CrossSectionData`, while `data.panel.collapse` aggregates by `group`, `time`, or `cohort` over any subset of the eleven validated `--stats` (`mean`, `median`, `std`, `var`, `iqr`, `p10`, `p90`, `min`, `max`, `sum`, `count`).[^src-data-panel-ops][^ref-ops-index]

For staggered-adoption [causal DiD and event-study](../regression/causal-did-rdd.md) designs on cohort-tagged panels (such as `:mpdta`, `data.simulate --dgp staggered_did`, or `data.load --cohort-col`), `data.panel.event-time` appends `time_id - cohort_id`, and `data.panel.event-indicators` creates binned or unbinned indicator columns across `[window_start, window_end]` (requiring `window_start <= window_end`), omitting `--ref` (default `-1`) unless `--no-ref` is passed.[^src-data-panel-ops] In `frdc` v2.1.2, all 13 handle-taking ops here (`data.balance` plus all 12 `data.panel.*` ops) accept `--data` as a seamless alias for `--handle` (passing both throws `usage/conflicting-options`, exit `2`, `retryable = false`, `fixable_by_args = true`, with `[{"op": "remove", "path": "/params/data"}]`, `#451`), and non-finite cells (such as gap-induced `NaN`s from `lag`/`lead`/`diff` or `pad_nan`) serialize as RFC 8259 `null` with a 0-based `nonfinite` map (`#452`).[^src-bounds][^src-envelope]

# Operations and options

| Operation | CLI Command | Options (type, req/opt, default, choices/bounds) | Handle / Plot |
|---|---|---|---|
| [data.balance](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl) | `frdc data balance` | `--handle` (`handle`, req, Panel/TS); `--method` (`symbol`, opt, `"dfm"`, `dfm`/`intersect`/`inner`/`complete_groups`/`pad_nan`; TS supports `dfm` only); `--scope` (`symbol`, opt, `"global"`, `global`/`within_entity`); `--window` (`json`, opt, Panel period window); `--min-periods` (`int`, opt, `1`, `>= 1`); `--factors` (`int`, opt, `3`, `>= 1`); `--lags` (`int`, opt, `2`, `>= 1`); `--preserve-binary` (`bool`, opt, `true`); `--tol` (`float`, opt, `1e-12`, `> 0`); `--max-iter` (`int`, opt, `500`, `>= 1`); `--kind` (`string`, opt, `"panel"`, `panel`/`timeseries`). | Accepts/produces handle; plot supported. |
| [data.panel.between](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_panel_ops.jl) | `frdc data panel between` | `--handle` (`handle`, req, Panel); `--vars` (`array_string`, opt); `--weights` (`string`, opt, column selector or JSON array). Upstream: `transform_between`. | Accepts/produces handle; plot supported. |
| [data.panel.collapse](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_panel_ops.jl) | `frdc data panel collapse` | `--handle` (`handle`, req, Panel); `--by` (`symbol`, opt, `"group"`, `group`/`time`/`cohort`); `--stats` (`array_string`, opt, `["mean"]`, valid: `mean`/`median`/`std`/`var`/`iqr`/`p10`/`p90`/`min`/`max`/`sum`/`count`); `--vars` (`array_string`, opt); `--weights` (`string`, opt, column selector or JSON array). | Accepts/produces handle; plot supported. |
| [data.panel.diff](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl) | `frdc data panel diff` | `--handle` (`handle`, req, Panel); `--var` (`string`, req); `--order` (`int`, opt, `1`, `>= 1`); `--step` (`symbol`, opt, `"unit"`, `unit`/`auto`). Upstream: `add_panel_diff`. | Accepts/produces handle; plot supported. |
| [data.panel.event-indicators](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_panel_ops.jl) | `frdc data panel event-indicators` | `--handle` (`handle`, req, cohort-tagged Panel); `--window-start` (`int`, opt, `-4`); `--window-end` (`int`, opt, `8`, `>= window-start`); `--ref` (`int`, opt, `-1`); `--no-ref` (`bool`, opt, `false`); `--bin-endpoints` (`bool`, opt, `true`); `--prefix` (`string`, opt, `"event_"`). | Accepts/produces handle; plot supported. |
| [data.panel.event-time](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_panel_ops.jl) | `frdc data panel event-time` | `--handle` (`handle`, req, cohort-tagged Panel); `--name` (`string`, opt, `"event_time"`). Upstream: `add_event_time`. | Accepts/produces handle; plot supported. |
| [data.panel.fod](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_panel_ops.jl) | `frdc data panel fod` | `--handle` (`handle`, req, Panel); `--vars` (`array_string`, opt). Upstream: `transform_fod`. | Accepts/produces handle; plot supported. |
| [data.panel.lag](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl) | `frdc data panel lag` | `--handle` (`handle`, req, Panel); `--var` (`string`, req); `--order` (`int`, opt, `1`, `>= 0`); `--step` (`symbol`, opt, `"unit"`, `unit`/`auto`). Upstream: `add_panel_lag`. | Accepts/produces handle; plot supported. |
| [data.panel.lead](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl) | `frdc data panel lead` | `--handle` (`handle`, req, Panel); `--var` (`string`, req); `--order` (`int`, opt, `1`, `>= 0`); `--step` (`symbol`, opt, `"unit"`, `unit`/`auto`). Upstream: `add_panel_lead`. | Accepts/produces handle; plot supported. |
| [data.panel.mundlak](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_panel_ops.jl) | `frdc data panel mundlak` | `--handle` (`handle`, req, Panel); `--vars` (`array_string`, opt); `--prefix` (`string`, opt, `"mean_"`). Upstream: `add_mundlak_means`. | Accepts/produces handle; plot supported. |
| [data.panel.slice](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_panel_ops.jl) | `frdc data panel slice` | `--handle` (`handle`, req, Panel); `--period` (`string`, req, integer `time_id` or label); `--vars` (`array_string`, opt). Upstream: `cross_section_at`. | Accepts/produces handle; plot supported. |
| [data.panel.summary](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl) | `frdc data panel summary` | `--handle` (`handle`, req, Panel). Upstream: `panel_summary`. | Accepts/produces handle; no plot. |
| [data.panel.within](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_panel_ops.jl) | `frdc data panel within` | `--handle` (`handle`, req, Panel); `--effect` (`symbol`, opt, `"twoway"`, `group`/`time`/`twoway`); `--vars` (`array_string`, opt); `--weights` (`string`, opt, column selector or JSON array); `--tol` (`float`, opt, `1e-12`, `> 0`); `--max-iter` (`int`, opt, `2000`, `>= 1`). | Accepts/produces handle; plot supported. |

# Examples

```bash
# Inspect panel structure, balance :pwt, and construct two-way demeaned and FOD projections
frdc data panel summary --handle :pwt
frdc --save pwt_bal.jld2 data balance --handle :pwt --method intersect --min-periods 30
frdc --save grun_fe.jld2 data panel within --handle :grunfeld --effect twoway
frdc --save grun_fod.jld2 data panel fod --handle :grunfeld --vars invest,value,capital

# Collapse by group, slice one cross-section, and build event-study indicators on :mpdta
frdc data panel collapse --handle :grunfeld --by group --stats mean,std,count
frdc --save grun_1940.jld2 data panel slice --handle :grunfeld --period 1940
frdc --save mpdta_et.jld2 data panel event-time --handle :mpdta
frdc --save mpdta_ind.jld2 data panel event-indicators --handle mpdta_et.jld2 --window-start -3 --window-end 3 --ref -1
```

# See also

* [Dataset Loading, Export, Simulation, and Analytic Truths](io.md) - load cohort-tagged panels with `data.load --kind panel --cohort-col`.
* [Panel Regression and Dynamic Panel GMM](../regression/panel.md) - FE, RE, Arellano-Bond/Blundell-Bond GMM, and correlated-RE estimators.
* [Causal Inference, Difference-in-Differences, and RDD](../regression/causal-did-rdd.md) - staggered DiD and event-study estimation on `:mpdta`.
* [Panel Unit-Root and Cointegration Tests](../teststat/panel-tests.md) - require balanced panels prepared with `data.balance`.
* [Missing-Data Diagnostics, Single Imputation, and Rubin Multiple Imputation](missing.md) - panel EM-PCA, MC-NNM, and group-aware imputation alternatives.

[^src-data-panel-ops]: Friedman-cli src/pillars/data_panel_ops.jl source
[^src-data]: Friedman-cli src/pillars/data.jl source
[^src-container-hints]: Friedman-cli src/io/container_hints.jl source
[^ref-ops-index]: Friedman-cli Operation Index reference
[^src-bounds]: Friedman-cli src/registry/bounds.jl source
[^src-envelope]: Friedman-cli src/output/envelope.jl source
