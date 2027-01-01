---
type: Feature
title: "Linear State-Space, Unobserved Components, Simulation Smoothing, and TVP Regression"
description: "Custom linear-Gaussian state-space filtering and smoothing, local-level, local-linear-trend, and Harvey BSM models, Durbin-Koopman simulation smoothing, and time-varying-parameter regressions."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_estimate.jl
tags: [state-space, kalman, bsm, local-level, local-linear-trend, simulation-smoother, tvp-regression, time-series]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:19Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:46:56Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:07Z", method: "machine-confirmed" }
sources:
  - id: src-ts-est
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_estimate.jl
    title: "Friedman-cli src/pillars/timeseries_estimate.jl"
  - id: src-v220
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/v220_ts_teststat.jl
    title: "Friedman-cli src/pillars/v220_ts_teststat.jl"
  - id: src-model-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/model_views.jl
    title: "Friedman-cli src/output/model_views.jl"
---

Linear-Gaussian state-space estimation spans four specialized structural MLE models plus general Kalman filtering/smoothing and Durbin-Koopman posterior trajectory sampling.[^src-ts-est][^src-v220] For univariate unobserved-components decomposition, choose `local-level` (random-walk trend plus noise), `local-linear-trend` (adds a stochastic drift/slope), or Harvey's `bsm` (`src/pillars/v220_ts_teststat.jl`, adding `dummy` or `trigonometric` seasonality with `--seasonal-period` auto-inferred as `12`/`4`/`2` for monthly, quarterly, or semiannual `TimeSeriesData`).[^src-ts-est][^src-v220] For drifting slope coefficients in linear regressions, `estimate.timeseries.tvp-reg` fits random-walk state variances by L-BFGS MLE and runs the Kalman smoother over the regression betas.[^src-ts-est]

Custom systems use `estimate.timeseries.statespace`, which requires `--data` plus **either** `--model-handle` (an existing `StateSpaceModel` `.jld2`) **or** `--spec` (JSON matrices `{Z, H, T, Q}` with optional `R, d, c, G, a1, P1`; key `Tt` is accepted as an alias for `T`)—supplying both triggers `usage/conflicting-options` and omitting both triggers `usage/missing-required`.[^src-ts-est] All structural MLE ops default to `--init-mode kappa` with diffuse prior variance scale `--kappa 1000000` (avoiding ill-conditioned startup while matching exact diffuse likelihoods on `--init-mode diffuse`; `statespace`, `local-level`, `local-linear-trend`, and `tvp-reg` also support `stationary` and `explicit`).[^src-ts-est][^src-v220] In `frdc v2.1.2`, `_views_for_statespace_model` in `src/output/model_views.jl` emits multi-view JSON tables for `StateSpaceModel`: `result`, `fit` (`method`, `init_mode`, `loglik`, `n_obs`, `n_state`, `T_obs`, `converged`), and (when non-empty) `smoothed_state` and `filtered_state` (`t`, `state_1`, ...).[^src-model-views]

`estimate.timeseries.sim-smooth` (`src/pillars/v220_ts_teststat.jl`) draws posterior state trajectories via Durbin-Koopman (2002) simulation smoothing from **either** `--handle` (`StateSpaceModel` or `NowcastDFM`) **or** `--spec` (`{Y, Z, T, R, H, Q, a1, P1}` with optional `c, d, G, predict_first`; `T_mat` and `Tt` are accepted aliases for `T`).[^src-v220] Unlike the other five ops, `sim-smooth` emits **tabular output only** (`produces_handle = false`, `supports_plot = false` — do not pass `--save`), returning views `states_mean` (`period, state, mean, std`), `states_draw1` (`period, state, value`), and—when `--draw-obs` is enabled—`obs_mean` (`period, variable, mean, std`) preserving observed entries bit-exact; `--threaded` defaults to `false` for RAM safety.[^src-v220]

# Operations and options

| Operation | CLI invocation | Options (`--kebab-case`, type, default, choices/bounds) | Upstream / Handle & Plot |
|---|---|---|---|
| [estimate.timeseries.statespace](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries statespace` | `--data` (`string`, req); `--cols` (`array_string`, opt); `--model-handle` (`handle`, opt, xor `--spec`); `--spec` (`json`, opt, `{Z,H,T,Q,[R,d,c,G,a1,P1]}`); `--init-mode` (`symbol`, default `kappa`, `kappa\|diffuse\|stationary\|explicit`); `--kappa` (`float`, default `1000000`, `>0`) | `estimate_statespace`; aliases `kalman filter`, `kalman`, `state space`, `statespace`; `in=true`, `out=true`, `plot=true` |
| [estimate.timeseries.local-level](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries local-level` | `--data` (`string`, req); `--col` (`string`, opt); `--init-mode` (`symbol`, default `kappa`, `kappa\|diffuse\|stationary\|explicit`); `--kappa` (`float`, default `1000000`, `>0`) | `estimate_local_level`; aliases `local level`, `random walk plus noise`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.local-linear-trend](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries local-linear-trend` | `--data` (`string`, req); `--col` (`string`, opt); `--init-mode` (`symbol`, default `kappa`, `kappa\|diffuse\|stationary\|explicit`); `--kappa` (`float`, default `1000000`, `>0`) | `estimate_local_linear_trend`; aliases `local linear trend`, `llt`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.bsm](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/v220_ts_teststat.jl) | `frdc estimate timeseries bsm` | `--data` (`string`, req); `--col` (`string`, opt); `--seasonal-period` (`int`, opt, `>=2`, auto-inferred for `TimeSeriesData`); `--seasonal` (`symbol`, default `dummy`, `dummy\|trigonometric`); `--init-mode` (`symbol`, default `kappa`, `kappa\|diffuse`); `--kappa` (`float`, default `1000000`, `>0`); `--max-iter` (`int`, default `1000`, `>=1`); `--tol` (`float`, opt, `>0`) | `estimate_basic_structural`; aliases `bsm`, `basic structural model`, `harvey bsm`, `harvey 1989`, `structural time series`, `unobserved components seasonal`, `trigonometric seasonal`; `in=true`, `out=true`, `plot=true` |
| [estimate.timeseries.sim-smooth](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/v220_ts_teststat.jl) | `frdc estimate timeseries sim-smooth` | `--handle` (`handle`, opt, `StateSpaceModel\|NowcastDFM`, xor `--spec`); `--spec` (`json`, opt, `{Y,Z,T,R,H,Q,a1,P1,[c,d,G,predict_first]}`); `--n-draws` (`int`, default `1`, `>=1`); `--draw-obs` (`bool`, default `false`); `--antithetic` (`bool`, default `false`); `--threaded` (`bool`, default `false`) | `kalman_simulation_smoother`; aliases `simulation smoother`, `kalman simulation smoother`, `durbin koopman`, `durbin koopman 2002`, `posterior state draws`, `carter kohn`, `ffbs`; `in=true`, `out=false`, `plot=false` (tabular views) |
| [estimate.timeseries.tvp-reg](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries tvp-reg` | `--data` (`string`, req); `--dep` (`string`, opt); `--indep` (`array_string`, opt); `--data-x` (`string`, opt); `--include-intercept` (`bool`, default `true`); `--init-mode` (`symbol`, default `kappa`, `kappa\|diffuse\|stationary\|explicit`); `--kappa` (`float`, default `1000000`, `>0`); `--max-iter` (`int`, default `1000`, `>=1`); `--tol` (`float`, opt, `>0`) | `estimate_tvp_reg`; aliases `tvp regression`, `time varying regression`; `in=false`, `out=true`, `plot=true` |

# Examples

```bash
# Fit local-level and local-linear-trend structural models to the Nile flow series
frdc estimate timeseries local-level --data :nile --init-mode kappa --save nile_ll.jld2
frdc estimate timeseries local-linear-trend --data :nile --init-mode diffuse --save nile_llt.jld2

# Harvey BSM with trigonometric seasonality (seasonal period auto-inferred as 12)
frdc estimate timeseries bsm --data :us_nsa --seasonal trigonometric --init-mode kappa --save nsa_bsm.jld2

# Durbin-Koopman simulation smoother (tabular output, produces_handle=false -> omit --save)
frdc --seed 42 --slice-view states_mean estimate timeseries sim-smooth --handle nile_ll.jld2 --n-draws 20 --draw-obs --antithetic

# Custom scalar AR(1)-plus-noise Kalman filter/smoother via JSON matrix spec
frdc estimate timeseries statespace --data :nile --spec '{"Z":[[1.0]],"H":[[15099.0]],"T":[[1.0]],"Q":[[1469.1]]}' --save nile_ssm.jld2

# Time-varying-parameter regression on Danish money demand
frdc estimate timeseries tvp-reg --data :denmark --dep LRM --indep LRY,IBO --max-iter 500 --save dk_tvp.jld2
```

# See also

* [Trend-Cycle Decomposition Filters and X-13ARIMA-SEATS Seasonal Adjustment](filters.md) - nonparametric trend-cycle and X-13 alternatives to `bsm` and `local-linear-trend`.
* [Bayesian VAR and TVP-VAR](../multivariate/bvar.md) - multivariate time-varying-parameter state-space models with stochastic volatility.
* [FAVAR and Mixed-Frequency Nowcasting](../multivariate/nowcast.md) - `NowcastDFM` handles accepted directly by `estimate.timeseries.sim-smooth`.
* [Missing Data Diagnosis and Imputation](../data/missing.md) - companion v2.2.0 missingness tests (`test.mcar`, `test.wald-mi`) and imputation pipelines.
* [Handles and Reproducibility](../infrastructure/handles-reproducibility.md) - saving and inspecting `StateSpaceModel` handles.

[^src-ts-est]: Friedman-cli src/pillars/timeseries_estimate.jl
[^src-v220]: Friedman-cli src/pillars/v220_ts_teststat.jl
[^src-model-views]: Friedman-cli src/output/model_views.jl
