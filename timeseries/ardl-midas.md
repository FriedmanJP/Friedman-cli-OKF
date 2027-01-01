---
type: Feature
title: "ARDL, NARDL, Mixed-Frequency MIDAS, and Cointegrating Regressions"
description: "Single-equation ARDL, asymmetric partial-sum NARDL, mixed-frequency MIDAS and ADL-MIDAS, FMOLS/CCR/DOLS cointegrating regressions, and panel PMG/MG/DFE error-correction models."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_estimate.jl
tags: [ardl, nardl, midas, fmols, ccr, dols, cointegration, pmg, time-series]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:19Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:46:56Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:07Z", method: "machine-confirmed" }
sources:
  - id: src-ts-est
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_estimate.jl
    title: "Friedman-cli src/pillars/timeseries_estimate.jl"
  - id: doc-presets
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/presets-and-datasets.md
    title: "Friedman-cli Presets, Datasets & Structural Catalog"
  - id: src-model-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/model_views.jl
    title: "Friedman-cli src/output/model_views.jl"
  - id: src-confint-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/confint_views.jl
    title: "Friedman-cli src/output/confint_views.jl"
  - id: mem-nardl
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/timeseries/ardl/nardl.jl
    title: "MacroEconometricModels src/timeseries/ardl/nardl.jl"
---

This concept groups dynamic single-equation and panel long-run regressions implemented in `src/pillars/timeseries_estimate.jl`.[^src-ts-est] Use `estimate.timeseries.ardl` for Pesaran-Shin-Smith (PSS) bounds-ready `ARDL(p, q)` models with mixed `I(0)`/`I(1)` regressors (`--case` `1..5` sets the deterministic specification, and `--collinearity omit|error` handles rank deficiency), and `estimate.timeseries.nardl` when positive and negative partial-sum shocks may transmit asymmetrically (`--asymmetric all` or comma-separated 1-based column indices).[^src-ts-est] Both accept `--ar-order` as `auto` or integer `>= 1` and `--lag-order` as `auto`, integer `>= 0`, or comma-separated per-regressor ints.

When predictors are sampled at higher frequency than the target (such as monthly indicators predicting quarterly GDP), `estimate.timeseries.midas` estimates parsimonious distributed-lag weights (`expalmon`, `beta2`, `beta3`, `almon` with `--poly-degree`, or unrestricted `umidas`) using required `--data-hf`, `--freq-ratio` (`m`), and `--midas-lags` (`K`), with optional target lags `--ar-order` for ADL-MIDAS and direct horizon `--horizon`.[^src-ts-est] For known `I(1)` cointegrating equations, `estimate.timeseries.cointreg` implements single-equation `fmols`, `ccr`, and `dols` with HAC kernel/bandwidth control (`andrews`, `nw94`, or numeric bandwidth), accepting trend aliases `const`/`constant` and `linear`/`trend`; multi-unit panel analogues live in `estimate.timeseries.panel-cointreg` (`group` vs `pooled` Pedroni FMOLS or Kao-Chiang-Mark-Sul DOLS) and `estimate.timeseries.pmg` (Pesaran-Shin-Smith `pmg`, `mg`, or `dfe` panel ARDL error-correction models).[^src-ts-est]

All six operations return persistable, plottable handles (`produces_handle = true`, `supports_plot = true`) and accept CSV/TSV/JSON/JLD2, `:example` datasets, or `$node` references; panel ops also accept `--id-col` and `--time-col` when inputs are tabular rather than pre-built `PanelData` handles.[^src-ts-est][^doc-presets] In `frdc v2.1.2`, `ARDLModel` passes through `_enrich_omitted_and_se_guard` in `src/output/model_views.jl` (exposing the `omitted` boolean column, masking omitted rows to `NaN`/RFC 8259 `null` + `nonfinite`, masking `stat`/`p_value` on active zero-SE rows, and emitting a task-scoped `@warn` into `envelope.warnings`), and `ARDLBoundsTest` adds a `fit` view (`fstat`, `tstat`, `k`, `case`, `cv_source`, `level`, `f_decision`, `t_decision`, `nobs`) alongside `result`.[^src-model-views] Because `MEM.report` does not expose a `conf_level` keyword on `ARDLModel`, `ARDLLongRun`, or `MIDASModel`, `_report_supports_conf_level` returns `false`, so JSON retains their native `0.68` (`DEFAULT_CI_MACRO`) intervals matching `frdc report` (override via `--conf-level`).[^src-confint-views] In `MEM v2.2.3` (`#1169`), `NARDLModel` dynamic-multiplier bootstrapping centers and applies Stine (1987) `sqrt(n / (n - k_eff))` DoF rescaling (`k_eff = count(.!a.omitted)` when `omitted` is non-empty, else `a.K`).[^mem-nardl] For system-wide cointegration rank and reduced-rank modeling, pair these estimators with [cointegration tests](../teststat/cointegration.md) and [VECM estimation](../multivariate/vecm.md); for multi-indicator mixed-frequency state-space nowcasting, see [FAVAR and nowcasting](../multivariate/nowcast.md).

# Operations and options

| Operation | CLI invocation | Options (`--kebab-case`, type, default, choices/bounds) | Upstream / Handle & Plot |
|---|---|---|---|
| [estimate.timeseries.ardl](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries ardl` | `--data` (`string`, req); `--dep` (`string`, opt); `--indep` (`array_string`, opt); `--data-x` (`string`, opt); `--ar-order` (`string`, default `auto`); `--lag-order` (`string`, default `auto`); `--max-p` (`int`, default `4`, `>=0`); `--max-q` (`int`, default `4`, `>=0`); `--ic` (`symbol`, default `aic`, `aic\|bic`); `--case` (`int`, default `3`, PSS `1..5`); `--collinearity` (`symbol`, default `omit`, `omit\|error`) | `estimate_ardl`; alias `ardl`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.nardl](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries nardl` | `--data` (`string`, req); `--dep` (`string`, opt); `--indep` (`array_string`, opt); `--data-x` (`string`, opt); `--asymmetric` (`string`, default `all`, `'all'` or 1-based CSV indices); `--ar-order` (`string`, default `auto`); `--lag-order` (`string`, default `auto`); `--max-p` (`int`, default `4`, `>=0`); `--max-q` (`int`, default `4`, `>=0`); `--ic` (`symbol`, default `aic`, `aic\|bic`); `--case` (`int`, default `3`, PSS `1..5`) | `estimate_nardl`; aliases `nardl`, `nonlinear ardl`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.midas](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries midas` | `--data` (`string`, req); `--col` (`string`, opt); `--data-hf` (`string`, req); `--col-hf` (`string`, opt); `--freq-ratio` (`int`, req, `>=1`); `--midas-lags` (`int`, req, `>=1`); `--weights` (`symbol`, default `expalmon`, `expalmon\|beta2\|beta3\|almon\|umidas`); `--ar-order` (`int`, default `0`, `>=0`); `--poly-degree` (`int`, default `2`, `>=0`); `--horizon` (`int`, default `1`, `>=1`); `--max-iter` (`int`, default `500`, `>=1`) | `estimate_midas`; alias `midas`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.cointreg](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries cointreg` | `--data` (`string`, req); `--dep` (`string`, opt); `--indep` (`array_string`, opt); `--data-x` (`string`, opt); `--method` (`symbol`, default `fmols`, `fmols\|ccr\|dols`); `--trend` (`symbol`, default `const`, `none\|const\|constant\|linear\|trend`); `--kernel` (`symbol`, default `bartlett`, `bartlett\|parzen\|qs\|quadratic_spectral\|tukey_hanning`); `--bandwidth` (`string`, default `andrews`, `'andrews'`, `'nw94'`, or numeric); `--leads` (`string`, default `auto`); `--lags` (`string`, default `auto`); `--ic` (`symbol`, default `aic`, `aic\|bic`); `--dols-se` (`symbol`, default `lrv`, `lrv\|robust`) | `estimate_cointreg`; aliases `fmols`, `dols`, `cointreg`, `cointegrating regression`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.panel-cointreg](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries panel-cointreg` | `--data` (`string`, req); `--dep` (`string`, opt); `--indep` (`array_string`, opt); `--id-col` (`string`, opt); `--time-col` (`string`, opt); `--pooling` (`symbol`, default `group`, `group\|pooled`); `--method` (`symbol`, default `fmols`, `fmols\|dols`); `--trend` (`symbol`, default `const`, `none\|const\|constant\|linear\|trend`); `--kernel` (`symbol`, default `bartlett`, `bartlett\|parzen\|qs\|quadratic_spectral\|tukey_hanning`); `--bandwidth` (`string`, default `andrews`); `--leads` (`string`, default `auto`); `--lags` (`string`, default `auto`); `--ic` (`symbol`, default `aic`, `aic\|bic`); `--dols-se` (`symbol`, default `lrv`, `lrv\|robust`) | `estimate_panel_cointreg`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.pmg](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries pmg` | `--data` (`string`, req); `--dep` (`string`, opt); `--indep` (`array_string`, opt); `--id-col` (`string`, opt); `--time-col` (`string`, opt); `--ar-order` (`int`, default `1`, `>=0`); `--lag-order` (`int`, default `1`, `>=1`); `--method` (`symbol`, default `pmg`, `pmg\|mg\|dfe`); `--trend` (`symbol`, default `constant`, `none\|const\|constant\|linear\|trend`); `--max-iter` (`int`, default `100`, `>=1`); `--tol` (`float`, opt, `>0`) | `estimate_pmg`; aliases `pmg`, `pooled mean group`; `in=false`, `out=true`, `plot=true` |

# Examples

```bash
# ARDL(p,q) with AIC lag selection and PSS Case 3 intercept on Danish money demand
frdc estimate timeseries ardl --data :denmark --dep LRM --indep LRY,IBO,IDE --ar-order auto --lag-order auto --ic aic --case 3 --save dk_ardl.jld2

# Asymmetric NARDL with partial-sum decomposition on regressor 1 (LRY)
frdc estimate timeseries nardl --data :denmark --dep LRM --indep LRY,IBO --asymmetric 1 --ar-order 1 --lag-order 1 --save dk_nardl.jld2

# Single-equation DOLS cointegrating regression with Andrews bandwidth
frdc estimate timeseries cointreg --data :denmark --dep LRM --indep LRY,IBO --method dols --kernel bartlett --bandwidth andrews --save dk_dols.jld2

# Panel FMOLS (group-mean) and PMG error-correction on Grunfeld investment panel
frdc estimate timeseries panel-cointreg --data :grunfeld --dep invest --indep value,capital --method fmols --pooling group --save gr_pfmols.jld2
frdc estimate timeseries pmg --data :grunfeld --dep invest --indep value,capital --ar-order 1 --lag-order 1 --method pmg --save gr_pmg.jld2

# Mixed-frequency MIDAS (monthly indicator -> quarterly target, m=3, K=12)
frdc estimate timeseries midas --data y_q.csv --col gdp_g --data-hf x_m.csv --col-hf pmi --freq-ratio 3 --midas-lags 12 --weights expalmon --save midas.jld2
```

# See also

* [Cointegration Tests](../teststat/cointegration.md) - Johansen, Engle-Granger, and panel cointegration tests supporting long-run specifications.
* [Vector Error Correction Models](../multivariate/vecm.md) - multivariate reduced-rank cointegration when multiple variables are endogenous.
* [Panel Regression](../regression/panel.md) - static and dynamic fixed-effects panel estimators complementing `panel-cointreg` and `pmg`.
* [Frequency Conversion and Alignment](../data/frequency.md) - aggregation and disaggregation utilities for mixed-frequency preparation.
* [FAVAR and Mixed-Frequency Nowcasting](../multivariate/nowcast.md) - multi-equation state-space alternative to single-equation `midas`.

[^src-ts-est]: Friedman-cli src/pillars/timeseries_estimate.jl
[^doc-presets]: Friedman-cli Presets, Datasets & Structural Catalog
[^src-model-views]: Friedman-cli src/output/model_views.jl
[^src-confint-views]: Friedman-cli src/output/confint_views.jl
[^mem-nardl]: MacroEconometricModels src/timeseries/ardl/nardl.jl
