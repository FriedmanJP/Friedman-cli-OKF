---
type: Feature
title: "Impulse Responses, FEVD, Historical Decomposition, Forecasting, and Growth-at-Risk"
description: "Generic post-estimation operations for structural impulse responses, FEVD, historical decomposition, unconditional and conditional forecasts, forecast evaluation/combination, Growth-at-Risk, predictions, and residuals."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation.jl
tags: [irf, fevd, hd, forecast, conditional-forecast, gar, predict, residuals, post-estimation]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:57Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-24T00:31:41Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:48:35Z", method: "machine-confirmed" }
sources:
  - id: src-post-est
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation.jl
    title: "Friedman-cli post-estimation pillar"
  - id: doc-quickref
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/quickref.md
    title: "Friedman-cli agent quickref"
  - id: doc-agent-contract
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/agent-contract.md
    title: "Friedman-cli agent contract"
  - id: doc-footguns
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/footguns-and-recovery.md
    title: "Friedman-cli footguns and recovery"
  - id: mem-fceval
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/timeseries/fceval/metrics.jl
    title: "MacroEconometricModels src/timeseries/fceval/metrics.jl"
  - id: src-post-est-h
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation_helpers.jl
    title: "Friedman-cli src/pillars/post_estimation_helpers.jl"
  - id: mem-mfvar
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/bvar/mfvar.jl
    title: "MacroEconometricModels src/multivariate/bvar/mfvar.jl"
  - id: mem-favar-fc
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/favar/forecast.jl
    title: "MacroEconometricModels src/multivariate/favar/forecast.jl"
  - id: mem-reg-predict
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/regression/linear/predict.jl
    title: "MacroEconometricModels src/regression/linear/predict.jl"
  - id: mem-sys-types
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/regression/systems/types.jl
    title: "MacroEconometricModels src/regression/systems/types.jl"
  - id: src-model-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/model_views.jl
    title: "Friedman-cli src/output/model_views.jl"
  - id: mem-irf
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/innovation/irf.jl
    title: "MacroEconometricModels src/multivariate/innovation/irf.jl"
  - id: mem-svar-ab
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/svar/ab.jl
    title: "MacroEconometricModels src/multivariate/svar/ab.jl"
---

All 10 post-estimation commands in `src/pillars/post_estimation.jl` dispatch generically across fitted model handles from [VAR](var.md), [BVAR](bvar.md), [VECM](vecm.md), [PVAR/SVARMA](pvar-svarma.md), [SVAR](svar-economic.md), [Local Projections](local-projections.md), [Factor/FAVAR/SDFM](factors.md), and structural DSGE workflows, accepting a `.jld2`, `bundle.jld2#key`, or in-DAG `$step_id` reference via `--handle`.[^src-post-est] Innovation-accounting commands compute structural or reduced-form impulse responses (`irf`, with `--cumulative`, `--orth`, `--normalize`, `--from`/`--sss-method` for higher-order perturbation models, `--allow-indeterminate` defaulting to `false` for non-determinate `DSGESolution` handles per `MEM v2.2.1` `#1132`, and `--space factor|panel` for FAVAR/SDFM), standard or order-invariant Pesaran-Shin generalized forecast error variance decompositions (`fevd`, accepting an optional `--identified` SVAR handle and `--allow-indeterminate`), and full-sample or windowed historical shock decompositions (`hd`, also accepting `--identified`).[^src-post-est][^src-post-est-h] Both `fevd` and `hd` now support `MFVARPosterior` handles at the high frequency with deterministic `--seed` (`ctx.rng`) forwarding alongside `irf` and `forecast.run`, and `_pe_slurp_accepts_kw` (via `_pe_q_kw_ok`) whitelists `:n_narrative_sims` strictly for `method = narrative` on `irf`, `fevd`, and `hd` (supplied via `--extra` on `irf`; neither `fevd` nor `hd` exposes `--extra`).[^src-post-est-h][^mem-mfvar] Model diagnostics `predict` (returning out-of-sample predictions or in-sample `--fitted` values; now covering `RobustRegModel` in-sample and single-matrix `--newdata`, plus `SURModel` and `ThreeSLSModel` in-sample and multi-equation JSON array-of-matrices or `.json`/`.jld2` `--newdata` via `_pe_load_system_newdata` in `src/pillars/post_estimation_helpers.jl`) and `residuals` (supporting optional LP `--horizons` index or discrete-choice `--kind`) emit tables only without creating handles or plots.[^src-post-est][^src-post-est-h][^mem-reg-predict][^mem-sys-types]

For multi-step forecasting, `forecast.run` covers unconditional projections across supported model types (including `BayesianFAVARPosterior` with `--space factor|panel`, `--stationary-only` bootstrap filtering, `--rearrange` quantile rearrangement, `--target-var` for nowcast models, and `--shock-path` for LP/StructuralLP), while `forecast.conditional` implements Waggoner-Zha conditional projections constrained by a JSON array `--conditions` (`[{"variable":"ffr","horizon":1,"value":5.0,"sd":0.15}]`, where `sd=0` is hard equality and `sd>0` is a soft corridor, optionally restricted to `--driving-shocks`).[^src-post-est][^doc-quickref][^mem-favar-fc] Downside tail risk is handled by `forecast.gar` (Adrian-Boyarchenko-Giannone Growth-at-Risk predictive quantiles with `skewed_t`, `normal`, or `none` density fit and `--rearrange`; `--handle` requires a persisted `.jld2` handle or `$step_id` reference rather than a raw `:example` ref).[^src-post-est] Out-of-sample comparison and pooling live in `forecast.evaluate` (ME, MAE, RMSE, MAPE, sMAPE, MASE with `--insample`/`--seasonal-period`, Theil `U1`/`U2`, and the Theil MSE bias/variance/covariance decomposition) and `forecast.combine` (`equal`, `bates_granger`, or `granger_ramanathan` weights).[^src-post-est][^mem-fceval]

**Critical global flag shadowing, horizon conventions, and fail-closed option validation**: trailing `--horizons`, `--vars`, `--shocks`, and `--conditions` bind to operation parameters rather than global output slicers (`--horizons` is shadowed on 27 ops including `irf`, `fevd`, `hd`, `forecast.{run,conditional,gar}`, `predict`, and `residuals`; `--conditions` is shadowed by `forecast.conditional`).[^doc-quickref][^doc-footguns] Always place colliding globals **before** `<op-path>`, or use the collision-free aliases **`--slice-horizons`**, **`--slice-vars`**, and **`--slice-shocks`** anywhere on the command line (see [CLI grammar and Envelope v2](../infrastructure/cli-grammar-envelope.md)).[^doc-quickref][^doc-agent-contract] In addition, `VAR/SVAR/BVAR/MF-VAR/FAVAR/VECM/PVAR` `irf --horizons H` computes `H` steps indexed **0-based `0..H-1`** (so `--horizons 20` is required to include `h=12`; only LP IRFs cover `0..H`, `fevd --horizons H` covers `1..H`, and `forecast.run`/`forecast.conditional` default to `--horizons 12`).[^src-post-est][^doc-footguns] Confidence-interval defaults on `irf`, `fevd`, `hd`, `forecast.run`, and `forecast.conditional` defer to upstream model defaults (commonly `68%` for Bayesian/macro intervals; override explicitly with `--conf-level` or `--quantiles`).[^doc-agent-contract]

In `frdc v2.1.2`, `_pe_check_enum_for_handle` in `src/pillars/post_estimation_helpers.jl` enforces fail-closed per-handle-type validation on `irf`, `fevd`, `hd`, `forecast.run`, `predict`, and `residuals`: unknown values raise `usage/invalid-choice` (exit `2`, with a nearest-candidate RFC 6902 `replace` patch), while globally valid choices unsupported by the loaded handle raise `spec/unsupported-model` (exit `4`).[^src-post-est-h] Specifically, `irf --ci-method` restricts `analytical` to `LPModel` (`VARModel`/`FAVARModel`/`VECMModel` accept `theoretical` only with `--method cholesky` and without `stationary_only` or `--normalize unit_effect`, `SVARModel` accepts `none|bootstrap` only, and `credible` applies to `VBQuantileFAVARPosterior`); `fevd --ci-method` allows only `none`, `fevd --generalized --normalize` requires `true|false` (else `usage/invalid-choice`), and non-generalized `fevd --normalize` accepts `unit_variance|unit_effect`; `hd --ci-method` allows `bootstrap` only on `SVARModel`; `forecast.run --ci-method` distinguishes `:analytic` (`VARModel`/`FAVARModel`), `:analytical` (`LPModel`/`StructuralLP`), `:simulation` (`VECMModel`/`DynamicFactorModel`), and `:theoretical` (`DynamicFactorModel`, `GDFM`, `CointegratedGDFM`, `FactorModel`); `forecast.run --method` applies only to `GeneralizedDynamicFactorModel`; `irf --regime` applies only to `StateLPModel`; `predict --kind` applies only to `RILogitModel`; and `residuals --kind` allows `response|pearson|deviance` strictly on `OrderedLogitModel`, `OrderedProbitModel`, and `MultinomialLogitModel` (`response` only on `RILogitModel`).[^src-post-est-h] Additionally, `_views_for_irf_band` attaches `band_type` and `conf_level` metadata to `TablePayload` views for `ImpulseResponse`, `LPImpulseResponse`, `BayesianImpulseResponse` (`"credible"` with rounded quantile spread), and `QuantileImpulseResponse`, and `MEM v2.2.3` (`#1169`) adds optional `--dof-adjust` (`bool`, upstream default `true`, never applied to proxy instruments) on `irf` and `hd` to toggle Stine (1987) `sqrt(T_fin / (T_fin - k))` finite-sample DoF residual rescaling during bootstrap.[^src-model-views][^src-post-est][^mem-irf][^mem-svar-ab]

# Operations and options

All 10 operations accept model/data handles (`accepts_handle=true`). `predict` and `residuals` produce tables only (`produces_handle=false`, `supports_plot=false`); `forecast.combine` and `forecast.evaluate` produce handles without plots (`produces_handle=true`, `supports_plot=false`); the remaining six produce handles and support plotting (`produces_handle=true`, `supports_plot=true`). Required flags are marked with `*`.

| Operation | CLI command | Key `--kebab-case` flags (type, default, choices/bounds) | Role (H-/H+/P) |
|---|---|---|---|
| [fevd](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation.jl) | `frdc fevd` | `--handle`* (handle); `--identified` (handle); `--horizons` (int, `>=1`, covers `1..H`); `--generalized` (bool, `false`); `--method` (symbol, 35 choices: 31 ID methods + `dsge_qr\|r2\|lp_a\|lp_b`); `--central` (symbol, `mean\|median`); `--ci-method` (symbol, `none`); `--conf-level` (float, `>0`, `<1`); `--n-boot` (int, `>=1`); `--n-draws` (int, `>=1`); `--quantiles` (array_float); `--normalize` (string, `unit_variance\|unit_effect` or `true\|false` with `--generalized`); `--shock-names` (array_string); `--space` (symbol, `factor\|panel`); `--include-idiosyncratic` (bool); `--allow-indeterminate` (bool, `false`) | Accepts handle, produces handle, plottable |
| [forecast.combine](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation.jl) | `frdc forecast combine` | `--actual`* (handle); `--actual-col` (string); `--forecasts`* (handle); `--forecast-cols` (array_string); `--method` (symbol, `equal`, `equal\|bates_granger\|granger_ramanathan`); `--model-names` (array_string) | Accepts handles, produces handle, no plot |
| [forecast.conditional](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation.jl) | `frdc forecast conditional` | `--handle`* (handle); `--conditions`* (json); `--horizons` (int, `12`, `>=1`); `--central` (symbol, `mean\|median`); `--conf-level` (float, `>0`, `<1`); `--n-sim` (int, `>=1`); `--n-draws` (int, `>=1`); `--driving-shocks` (array_int); `--shock-names` (array_string) | Accepts handle, produces handle, plottable |
| [forecast.evaluate](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation.jl) | `frdc forecast evaluate` | `--actual`* (handle); `--actual-col` (string); `--forecasts`* (handle); `--forecast-cols` (array_string); `--insample` (handle); `--insample-col` (string); `--seasonal-period` (int, `1`, `>=1`); `--model-names` (array_string) | Accepts handles, produces handle, no plot |
| [forecast.gar](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation.jl) | `frdc forecast gar` | `--handle`* (handle, persisted `.jld2` / `$step_id`); `--target` (string, `'1'`); `--horizons` (int, `1`, `>=1`); `--factors` (int, `>=1`); `--taus` (array_float); `--lags` (int, `1`, `>=1`); `--rearrange` (bool, `true`); `--alpha` (float, `0.05`, `>0`, `<1`); `--density` (symbol, `skewed_t`, `skewed_t\|normal\|none`); `--standardize` (bool, `true`); `--oos-split` (int) | Accepts handle, produces handle, plottable |
| [forecast.run](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation.jl) | `frdc forecast run` | `--handle`* (handle); `--horizons` (int, `12`, `>=1`); `--central` (symbol, `mean\|median`); `--ci-method` (symbol, `none\|bootstrap\|analytic\|analytical\|theoretical\|simulation`); `--conf-level` (float, `>0`, `<1`); `--n-boot` (int, `>=1`); `--n-draws` (int, `>=1`); `--n-sim` (int, `>=1`); `--method` (symbol, `ar\|one_sided\|spectral`, GDFM only); `--space` (symbol, `factor\|panel`); `--target-var` (string); `--stationary-only` (bool); `--rearrange` (bool); `--shock-path` (array_float) | Accepts handle, produces handle, plottable |
| [hd](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation.jl) | `frdc hd` | `--handle`* (handle); `--identified` (handle); `--horizons` (int, `>=1`); `--method` (symbol, 32 choices: 31 ID methods + `dsge_qr`); `--central` (symbol, `mean\|median`); `--ci-method` (symbol, `none\|bootstrap`, `bootstrap` SVARModel only); `--dof-adjust` (bool); `--n-draws` (int, `>=1`); `--conf-level` (float, `>0`, `<1`); `--quantiles` (array_float); `--shock-names` (array_string); `--space` (symbol, `factor\|panel`); `--include-idiosyncratic` (bool) | Accepts handle, produces handle, plottable |
| [irf](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation.jl) | `frdc irf` | `--handle`* (handle); `--horizons` (int, `>=1`, default `20` when required; `0..H-1` VAR/SVAR/BVAR/MF-VAR/FAVAR/VECM/PVAR, `0..H` LP); `--method` (symbol, 36 choices: 31 ID methods + `oirf\|girf\|analytical\|simulation\|dsge_qr`); `--shock` (string); `--central` (symbol, `mean\|median`); `--ci-method` (symbol, `none\|bootstrap\|theoretical\|analytical\|credible`); `--n-boot` (int, `>=1`); `--dof-adjust` (bool); `--n-draws` (int, `>=1`); `--conf-level` (float, `>0`, `<1`); `--quantiles` (array_float); `--shock-names` (array_string); `--space` (symbol, `factor\|panel`); `--regime` (symbol, `both\|expansion\|recession\|difference`, StateLPModel only); `--normalize` (symbol, `unit_variance\|unit_effect`); `--from` (symbol, `deterministic_ss\|stochastic_ss`); `--sss-method` (symbol, `pruned\|fixed_point`); `--allow-indeterminate` (bool, `false`); `--cumulative` (bool, `false`); `--orth` (bool); `--extra` (json) | Accepts handle, produces handle, plottable |
| [predict](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation.jl) | `frdc predict` | `--handle`* (handle); `--newdata` (handle); `--horizons` (int, `>=1`); `--fitted` (bool, `false`); `--kind` (symbol, `auto\|conditional\|unconditional`, RILogitModel only) | Accepts handle, tabular only (no handle/plot) |
| [residuals](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation.jl) | `frdc residuals` | `--handle`* (handle); `--horizons` (int, schema `>=1`, handler validates `min_h = 0`); `--kind` (symbol, `response\|pearson\|deviance`, `OrderedLogitModel`/`OrderedProbitModel`/`MultinomialLogitModel`, or `response` only on `RILogitModel`) | Accepts handle, tabular only (no handle/plot) |

# Examples

```bash
# Fit VAR(2) on :denmark and slice IRF output using leading globals OR --slice-* aliases
frdc estimate multivariate var --data :denmark --cols LRM,LRY,IBO,IDE --lags 2 --save ws.jld2#var2
frdc --horizons 0,1,4,8,12 irf --handle ws.jld2#var2 --horizons 20 --method cholesky --save ws.jld2#irf --save-plot irf.svg
# (omit --save-plot when slicing ImpulseResponse tables with global --vars)
frdc --horizons 0,1,4,8,12 --vars LRM,LRY irf --handle ws.jld2#var2 --horizons 20 --method cholesky
frdc fevd --handle ws.jld2#var2 --horizons 12 --generalized --slice-horizons 1,4,8,12 --slice-shocks 1,2 --save ws.jld2#fevd
frdc hd --handle ws.jld2#var2 --method cholesky --save ws.jld2#hd

# Unconditional and Waggoner-Zha soft conditional forecasts (note --horizons 8 is op arg)
frdc forecast run --handle ws.jld2#var2 --horizons 8 --ci-method bootstrap --n-boot 200 --save ws.jld2#fc
frdc forecast conditional --handle ws.jld2#var2 --horizons 8 --conditions '[{"variable":"IBO","horizon":1,"value":0.12,"sd":0.01}]' --n-sim 400 --save ws.jld2#cfc

# Extract residuals, fitted values, and Growth-at-Risk predictive quantiles (persist :denmark to .jld2 first)
frdc residuals --handle ws.jld2#var2
frdc predict --handle ws.jld2#var2 --fitted
frdc data example --dataset denmark --save dk.jld2
frdc forecast gar --handle dk.jld2 --target LRY --horizons 1 --density skewed_t --save ws.jld2#gar
```

# See also

* [Reduced-Form VAR Estimation](var.md) - primary producer of `VARModel` handles consumed by `irf`, `fevd`, `hd`, and `forecast.*`.
* [CLI Grammar, Shadowing, and Envelope v2](../infrastructure/cli-grammar-envelope.md) - full list of 13 shadowed globals and 7 collision-free aliases.
* [Reporting and Plotting](../infrastructure/reporting-plotting.md) - tri-backend `text`/`latex`/`html` reports, CI defaults, and `--view`/`--save-plot` options.
* [Handles and Reproducibility](../infrastructure/handles-reproducibility.md) - single `.jld2`, keyed `ws.jld2#key` bundles, and `$step_id` arena rules.
* [Forecast and SVAR Tests](../teststat/forecast-svar-tests.md) - Diebold-Mariano, Clark-West, Mincer-Zarnowitz, encompassing, Granger, and SVAR identification tests.

[^src-post-est]: Friedman-cli post-estimation pillar
[^doc-quickref]: Friedman-cli agent quickref
[^doc-agent-contract]: Friedman-cli agent contract
[^doc-footguns]: Friedman-cli footguns and recovery
[^mem-fceval]: MacroEconometricModels src/timeseries/fceval/metrics.jl
[^src-post-est-h]: Friedman-cli src/pillars/post_estimation_helpers.jl
[^mem-mfvar]: MacroEconometricModels src/multivariate/bvar/mfvar.jl
[^mem-favar-fc]: MacroEconometricModels src/multivariate/favar/forecast.jl
[^mem-reg-predict]: MacroEconometricModels src/regression/linear/predict.jl
[^mem-sys-types]: MacroEconometricModels src/regression/systems/types.jl
[^src-model-views]: Friedman-cli src/output/model_views.jl
[^mem-irf]: MacroEconometricModels src/multivariate/innovation/irf.jl
[^mem-svar-ab]: MacroEconometricModels src/multivariate/svar/ab.jl
