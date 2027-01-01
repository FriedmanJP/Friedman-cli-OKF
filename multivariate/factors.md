---
type: Feature
title: "Static, Dynamic, Generalized, Quantile, and Structural Factor Models and FAVAR"
description: "Large-panel dimension reduction via static PCA, Kalman-EM DFMs, spectral/one-sided/cointegrated/time-varying GDFMs, quantile factor models, FAVAR/QFAVAR, structural DFMs, and four factor-count selection criteria."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl
tags: [factors, dfm, gdfm, qfm, favar, qfavar, structural-dfm, selection, multivariate]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:19Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:07Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:07Z", method: "machine-confirmed" }
sources:
  - id: src-mv-factors
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl
    title: "Friedman-cli factor models and selection pillar"
  - id: doc-ops-index
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/ops-index.md
    title: "Friedman-cli operations index"
  - id: doc-presets-datasets
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/presets-and-datasets.md
    title: "Friedman-cli presets and datasets reference"
  - id: src-post-est
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation.jl
    title: "Friedman-cli src/pillars/post_estimation.jl"
  - id: mem-favar-est
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/favar/estimation.jl
    title: "MacroEconometricModels src/multivariate/favar/estimation.jl"
  - id: mem-favar-fc
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/favar/forecast.jl
    title: "MacroEconometricModels src/multivariate/favar/forecast.jl"
  - id: mem-favar-analysis
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/favar/analysis.jl
    title: "MacroEconometricModels src/multivariate/favar/analysis.jl"
  - id: mem-qfavar
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/favar/qfavar.jl
    title: "MacroEconometricModels src/multivariate/favar/qfavar.jl"
  - id: src-model-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/model_views.jl
    title: "Friedman-cli src/output/model_views.jl"
  - id: mem-factor-fhlz
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/factor/fhlz.jl
    title: "MacroEconometricModels src/multivariate/factor/fhlz.jl"
  - id: mem-factor-gen
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/factor/generalized.jl
    title: "MacroEconometricModels src/multivariate/factor/generalized.jl"
  - id: mem-factor-struct
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/factor/structural.jl
    title: "MacroEconometricModels src/multivariate/factor/structural.jl"
  - id: mem-factor-static
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/factor/static.jl
    title: "MacroEconometricModels src/multivariate/factor/static.jl"
  - id: mem-factor-dyn
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/factor/dynamic.jl
    title: "MacroEconometricModels src/multivariate/factor/dynamic.jl"
  - id: mem-factor-gdfmi1
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/factor/gdfm_i1.jl
    title: "MacroEconometricModels src/multivariate/factor/gdfm_i1.jl"
  - id: src-confint-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/confint_views.jl
    title: "Friedman-cli src/output/confint_views.jl"
---

High-dimensional macroeconomic panels such as `:fred_md` and `:fred_qd` exceed the parameter budget of unrestricted VARs, so `frdc` provides 11 factor-model estimation commands paired with 4 information-criterion selection operations in a single pillar.[^src-mv-factors][^doc-presets-datasets] Every estimator accepts `--data`, optional `--cols`/`--frequency`/`--date-col` selectors, produces a persistable JLD2 v2 handle, and supports plotting; among the four `select.*` operations (all `produces_handle=false`), `select.factors` (Bai-Ng, Ahn-Horenstein, Onatski ED), `select.gdfm-factors` (Hallin-Liška, Onatski, Bai-Ng, Amengual-Watson, eigenvalue ratio), and `select.qfm-factors` now advertise `supports_plot=true` (`H, P`), whereas `select.dynamic-factors` remains tabular only (`supports_plot=false`).[^src-mv-factors][^doc-ops-index]

Choose the factor architecture that matches panel dynamics, stationarity, and tail focus:

- **Static and state-space DFMs**: Run `select.factors` (Bai-Ng IC, Ahn-Horenstein ER/GR, or Onatski ED) before `estimate.multivariate.factors` (PCA, with optional JSON `--blocks` structure), or use `select.dynamic-factors` to jointly pick factor count `r` and VAR lag `p` before `estimate.multivariate.dynamic-factors` (`two_step` PCA or Kalman `em`, toggling `--diagonal-idio`).[^src-mv-factors]
- **Generalized and structural DFMs (infinite-dimensional moving-average loadings)**: Run `select.gdfm-factors` (`hallin_liska`, `onatski`, `bai_ng`, `amengual_watson`, or `eigenvalue_ratio`) to choose dynamic factor count `q`. Estimate two-sided spectral GDFM via `estimate.multivariate.gdfm`, causal one-sided block-VAR FHLZ (2015/2017) via `estimate.multivariate.gdfm-fhlz`, cointegrated `I(1)` common trends via `estimate.multivariate.gdfm-i1` (`--trend`, `--identification`, `--n-permanent`), locally stationary evolving loadings via `estimate.multivariate.tv-gdfm`, or structurally identified DFMs via `estimate.multivariate.structural-dfm` (accepting either `--data` or an existing `GeneralizedDynamicFactorModel` via `--handle`, `--method fglr|fhlz`, and `--dynamic-factors auto` or integer).[^src-mv-factors]
- **Quantile and panel-quantile factor models**: Select quantile rank via `select.qfm-factors` (rank minimization and IC1-IC3), estimate single-`--tau` or multi-quantile `--taus` grids via `estimate.multivariate.qfm` (`iqr` or `smoothed_iqr`, with `--factors auto` supported), or include interactive fixed effects in longitudinal panels via `estimate.multivariate.panel-qfm` (`--id-col`, `--time-col`, required `--dep-var` and `--regressors`).[^src-mv-factors]
- **Factor-Augmented VARs**: Combine large-panel latent factors with observed policy/key indicators (`--key-data` or `--key-vars`, defaulting to the last column) in `estimate.multivariate.favar` (`two_step` or `bayesian` Gibbs with `--n-draws`/`--burnin`; both paths enforce `--slow-indices` factor-rotation anchors, with Bayesian FAVAR requiring at least `r` non-key slow indices, zeroing non-key slow loadings on `Y_key` in every sweep, and honoring `--burnin 0` literally) and its tail-sensitive counterpart `estimate.multivariate.qfavar` (`two_step` or Variational Bayes `vb`).[^src-mv-factors][^mem-favar-est]

In empirical workflows, transform non-stationary panels before static PCA, DFM, or FAVAR estimation using [FRED tcodes and data transforms](../data/transforms.md) (or model `I(1)` cointegrated panels directly with `estimate.multivariate.gdfm-i1`).[^doc-ops-index] For `gdfm` and `gdfm-fhlz`, ragged-edge missing observations can be handled directly via `--allow-missing` EM imputation (`--em-max-iter`, `--em-tol`), while downstream `--space factor|panel` applies per terminal callee: `irf` on FAVAR/`BayesianFAVARPosterior`, QFAVAR, and structural DFM; `forecast.run` on FAVAR, `BayesianFAVARPosterior`, and QFAVAR; and `fevd`/`hd` on structural DFM (QFAVAR has no `fevd`/`hd` method).[^src-mv-factors][^src-post-est][^mem-favar-fc][^mem-favar-analysis][^mem-qfavar]

In `frdc v2.1.2`, `--identification` enforces closed enums on `estimate.multivariate.structural-dfm` (27 choices) and `estimate.multivariate.gdfm-i1` (5 choices).[^src-mv-factors] For JSON output, `FactorModel`, `DynamicFactorModel`, and `FAVARModel` emit multi-view tables (`result`, `variance_explained` when eigenvalues/explained/cumulative variance are present, and `fit`) via `_views_for_factor_model` in `src/output/model_views.jl`; `FAVARModel` emits `(equation, term, estimate)` without CI columns (and `MEM.report(io, ::FAVARModel)` takes no `conf_level` keyword), while `BayesianFAVARPosterior` is excluded from the default `0.95` override and retains `68%` (`DEFAULT_CI_MACRO`).[^src-model-views][^src-confint-views] In `MEM v2.2.3`, `_sdfm_proxy_H` computes its first-stage weak-instrument `F` diagnostic on residuals projected onto the unit-norm loading vector of the normalizing observable (`Lambda[i_norm, :]`); FHLZ block-VAR regularization decays as `min(8e-3, 2.4 / T_obs) * tr_scale` (`O(1/T)` for `T > 300`); FHLR one-sided factor forecasting trims the initial `s_use` burn-in rows before centering factors, estimating `Φ_F`, and computing idiosyncratic variance; and factor/SDFM bootstrap loops center residuals and apply Stine (1987) DoF rescaling (`k = 1 + r*p` static PCA, `1 + r*p` or `r*p` dynamic DFM, `1` or `2` GDFM AR(1), `r` idio and `r + 1` VAR(1) innovations in FHLR, and `k = q` idio vs `k = 0` unscaled whitened shocks in GDFM-I1 and FHLZ SDFM—where `:wild` with `:rademacher` switches to `:mammen`, `Σ_u*` is computed directly from `U_boot`, and bootstrap quantile bands are no longer clamped to point forecasts).[^mem-factor-struct][^mem-factor-fhlz][^mem-factor-gen][^mem-factor-static][^mem-factor-dyn][^mem-factor-gdfmi1][^mem-favar-analysis]

# Operations and options

All 11 `estimate.multivariate.*` operations accept data handles (`structural-dfm` also accepts a `GeneralizedDynamicFactorModel` `--handle`), produce persistable handles, and support plotting (`produces_handle=true`, `supports_plot=true`). All 4 `select.*` operations accept data handles without producing a model handle (`produces_handle=false`): `select.factors`, `select.gdfm-factors`, and `select.qfm-factors` support plotting (`supports_plot=true`), while `select.dynamic-factors` is tabular only (`supports_plot=false`). Required flags are marked with `*`.

| Operation | CLI command | Key `--kebab-case` flags (type, default, choices/bounds) | Role (H-/H+/P) |
|---|---|---|---|
| [estimate.multivariate.dynamic-factors](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc estimate multivariate dynamic-factors` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`); `--date-col` (string); `--factors` (int, `2`, `>=1`); `--lags` (int, `1`, `>=1`); `--method` (symbol, `two_step`, `two_step\|em`); `--standardize` (bool, `true`); `--max-iter` (int, `100`, `>=1`); `--tol` (float, `1e-06`, `>0`); `--diagonal-idio` (bool, `true`) | Accepts data, produces handle, plottable |
| [estimate.multivariate.factors](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc estimate multivariate factors` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`); `--date-col` (string); `--factors` (int, `2`, `>=1`); `--standardize` (bool, `true`); `--blocks` (json) | Accepts data, produces handle, plottable |
| [estimate.multivariate.favar](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc estimate multivariate favar` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`); `--date-col` (string); `--key-data` (handle); `--key-vars` (array_string); `--factors` (int, `2`, `>=1`); `--lags` (int, `2`, `>=1`); `--method` (symbol, `two_step`, `two_step\|bayesian`); `--slow-indices` (array_int); `--n-draws` (int, `5000`, `>=1`); `--burnin` (int, `1000`, `>=0`) | Accepts data, produces handle, plottable |
| [estimate.multivariate.gdfm](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc estimate multivariate gdfm` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`); `--date-col` (string); `--dynamic-factors` (int, `2`, `>=1`); `--static-factors` (int, `0`, `>=0`); `--standardize` (bool, `true`); `--bandwidth` (int, `0`, `>=0`); `--kernel` (symbol, `bartlett`, `bartlett\|parzen\|tukey`); `--allow-missing` (bool, `false`); `--em-max-iter` (int, `50`, `>=1`); `--em-tol` (float, `0.0001`, `>0`); `--n-lags-proj` (int, `0`, `>=0`) | Accepts data, produces handle, plottable |
| [estimate.multivariate.gdfm-fhlz](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc estimate multivariate gdfm-fhlz` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`); `--date-col` (string); `--dynamic-factors` (int, `2`, `>=1`); `--bandwidth` (int, `0`, `>=0`); `--kernel` (symbol, `bartlett`, `bartlett\|parzen\|tukey`); `--max-lags` (int, `5`, `>=1`); `--lag-criterion` (symbol, `bic`, `bic\|aic`); `--n-perm` (int, `30`, `>=1`); `--irf-horizon` (int, `40`, `>=1`); `--standardize` (bool, `true`); `--allow-missing` (bool, `false`); `--em-max-iter` (int, `50`, `>=1`); `--em-tol` (float, `0.0001`, `>0`) | Accepts data, produces handle, plottable |
| [estimate.multivariate.gdfm-i1](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc estimate multivariate gdfm-i1` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`); `--date-col` (string); `--dynamic-factors` (int, `2`, `>=1`); `--max-lags` (int, `4`, `>=1`); `--n-perm` (int, `25`, `>=1`); `--bandwidth` (int, `0`, `>=0`); `--kernel` (symbol, `bartlett`, `bartlett\|parzen\|tukey`); `--trend` (symbol, `constant`, `none\|constant\|linear`); `--irf-horizon` (int, `40`, `>=1`); `--identification` (symbol, `permanent_transitory`, `permanent_transitory\|cholesky\|long_run\|sign\|proxy`); `--n-permanent` (int, `>=1`); `--order` (array_int); `--target-vars` (array_string); `--max-draws` (int, `1000`, `>=1`); `--lag-criterion` (symbol, `bic`, `bic\|aic`); `--standardize` (bool, `true`); `--shock-names` (array_string) | Accepts data, produces handle, plottable |
| [estimate.multivariate.panel-qfm](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc estimate multivariate panel-qfm` | `--data`* (handle); `--id-col` (string); `--time-col` (string); `--cols` (array_string); `--dep-var`* (string); `--regressors`* (array_string); `--factors` (string, `'1'`); `--tau` (float, `0.5`, `>0`, `<1`) | Accepts panel data, produces handle, plottable |
| [estimate.multivariate.qfavar](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc estimate multivariate qfavar` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`); `--date-col` (string); `--key-data` (handle); `--key-vars` (array_string); `--factors` (int, `2`, `>=1`); `--lags` (int, `2`, `>=1`); `--taus` (array_float, `[0.1, 0.5, 0.9]`); `--method` (symbol, `two_step`, `two_step\|vb`); `--standardize` (bool, `true`); `--cov-type` (symbol, `none`, `none\|asymptotic\|bootstrap`); `--vb-maxiter` (int, `100`, `>=1`); `--vb-tol` (float, `0.0001`, `>0`); `--n-draws` (int, `200`, `>=1`) | Accepts data, produces handle, plottable |
| [estimate.multivariate.qfm](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc estimate multivariate qfm` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`); `--date-col` (string); `--factors` (string, `'2'`); `--tau` (float, `0.5`, `>0`, `<1`); `--taus` (array_float); `--max-factors` (int, `>=1`); `--criterion` (symbol, `rank`, `rank\|ic1\|ic2\|ic3`); `--standardize` (bool, `false`); `--robust-scale` (bool, `true`); `--init` (symbol, `pca`, `pca\|quantile_svd\|random`); `--n-starts` (int, `3`, `>=1`); `--max-iter` (int, `200`, `>=1`); `--tol` (float, `1e-07`, `>0`); `--method` (symbol, `iqr`, `iqr\|smoothed_iqr`); `--kernel` (symbol, `gaussian`, `gaussian\|logistic\|epanechnikov`); `--cov-type` (symbol, `none`, `none\|asymptotic\|bootstrap`); `--n-boot` (int, `100`, `>=1`) | Accepts data, produces handle, plottable |
| [estimate.multivariate.structural-dfm](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc estimate multivariate structural-dfm` | `--handle` (handle); `--data` (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`); `--date-col` (string); `--dynamic-factors` (string, `'2'`); `--q-method` (symbol, `hallin_liska`, `hallin_liska\|bai_ng\|amengual_watson`); `--q-max` (int, `8`, `>=1`); `--identification` (symbol, `cholesky`, 27 choices: `cholesky\|sign\|narrative\|long_run\|proxy\|max_share\|fastica\|jade\|sobi\|dcov\|hsic\|student_t\|mixture_normal\|mixture_normal_asym\|pml\|skew_normal\|nongaussian_ml\|lms\|gmm_moments\|lewis_tvv\|sv_em\|markov_switching\|garch\|smooth_transition\|external_volatility\|arias\|uhlig`); `--lags` (string, `'auto'`); `--max-lags` (int, `>=1`); `--check-stability` (bool, `true`); `--horizons` (int, `40`, `>=1`); `--static-factors` (int, `0`, `>=0`); `--method` (symbol, `fglr`, `fglr\|fhlz`); `--n-perm` (int, `30`, `>=1`); `--order` (array_int); `--units` (symbol, `raw`, `raw\|standardized`); `--max-draws` (int, `1000`, `>=1`); `--target-vars` (array_string); `--standardize` (bool, `true`); `--bandwidth` (int, `0`, `>=0`); `--kernel` (symbol, `bartlett`, `bartlett\|parzen\|tukey`); `--shock-names` (array_string) | Accepts data/GDFM handle, produces handle, plottable |
| [estimate.multivariate.tv-gdfm](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc estimate multivariate tv-gdfm` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`); `--date-col` (string); `--dynamic-factors` (int, `2`, `>=1`); `--time-bandwidth` (float, `0`, `>=0`); `--lag-bandwidth` (int, `0`, `>=0`); `--time-kernel` (symbol, `epanechnikov`, `epanechnikov\|gaussian\|uniform`); `--lag-kernel` (symbol, `bartlett`, `bartlett\|parzen\|tukey`); `--n-grid` (int, `25`, `>=1`); `--standardize` (bool, `true`) | Accepts data, produces handle, plottable |
| [select.dynamic-factors](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc select dynamic-factors` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`); `--date-col` (string); `--max-factors` (int, `4`, `>=1`); `--max-lags` (int, `3`, `>=1`); `--standardize` (bool, `true`); `--method` (symbol, `two_step`, `two_step\|em`) | Accepts data, tabular only (no handle/plot) |
| [select.factors](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc select factors` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`); `--date-col` (string); `--max-factors` (int, `8`, `>=1`); `--method` (symbol, `bai_ng`, `bai_ng\|ahn_horenstein\|onatski_ed`); `--standardize` (bool, `true`) | Accepts data, tabular + plottable (no handle) |
| [select.gdfm-factors](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc select gdfm-factors` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`); `--date-col` (string); `--max-factors` (int, `>=1`); `--method` (symbol, `hallin_liska`, `hallin_liska\|onatski\|bai_ng\|amengual_watson\|eigenvalue_ratio`) | Accepts data, tabular + plottable (no handle) |
| [select.qfm-factors](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc select qfm-factors` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`); `--date-col` (string); `--max-factors` (int, `6`, `>=1`); `--tau` (float, `0.5`, `>0`, `<1`); `--method` (symbol, `iqr`, `iqr\|smoothed_iqr`); `--threshold-scale` (float, `1`, `>0`); `--warn-boundary` (bool, `true`) | Accepts data, tabular + plottable (no handle) |

All `--frequency` flags above accept `daily|weekly|monthly|quarterly|semiannual|yearly|mixed|other` (default `quarterly`).

# Examples

```bash
# Static & dynamic factor selection followed by PCA, Kalman-EM DFM, and structural DFM
frdc data simulate --dgp dynamic_factors --n-obs 200 --seed 7 --save dfm_data.jld2
frdc select factors --data dfm_data.jld2 --max-factors 6 --method bai_ng
frdc select dynamic-factors --data dfm_data.jld2 --max-factors 4 --max-lags 3 --method two_step
frdc estimate multivariate factors --data dfm_data.jld2 --factors 2 --save fac.jld2
frdc estimate multivariate dynamic-factors --data dfm_data.jld2 --factors 2 --lags 1 --method em --save dfm.jld2

# GDFM factor selection and one-sided structural DFM
frdc data simulate --dgp infinite_gdfm --n-obs 200 --seed 7 --save gdfm_data.jld2
frdc select gdfm-factors --data gdfm_data.jld2 --method hallin_liska
frdc estimate multivariate gdfm --data gdfm_data.jld2 --dynamic-factors 2 --save gdfm.jld2
frdc estimate multivariate structural-dfm --handle gdfm.jld2 --method fglr --identification cholesky --horizons 20 --save sdfm.jld2

# Quantile factors and two-step QFAVAR
frdc data simulate --dgp quantile_factors --n-obs 200 --seed 7 --save qf_data.jld2
frdc select qfm-factors --data qf_data.jld2 --tau 0.1 --max-factors 5
frdc estimate multivariate qfm --data qf_data.jld2 --factors 2 --taus 0.1,0.5,0.9 --method iqr --save qfm.jld2
frdc data simulate --dgp qfavar --n-obs 200 --seed 7 --save qfavar_data.jld2
frdc estimate multivariate qfavar --data qfavar_data.jld2 --factors 2 --lags 1 --taus 0.1,0.5,0.9 --save qfavar.jld2
```

# See also

* [Mixed-Frequency Nowcasting and Vintage News](nowcast.md) - Bańbura-Modugno `NowcastDFM` and GDFM nowcasting over ragged-edge panels.
* [Impulse Responses, FEVD, and Forecasting](innovation-forecast.md) - Growth-at-Risk (`forecast.gar`) and factor/panel-space `irf`, `fevd`, and `hd`.
* [Data Transforms](../data/transforms.md) - FRED `tcode` stationarity transformations before factor extraction.
* [State-Space Models](../timeseries/statespace.md) - Kalman smoothing foundations underlying dynamic factor EM estimation.
* [Panel Regressions](../regression/panel.md) - longitudinal modeling complementary to `estimate.multivariate.panel-qfm`.

[^src-mv-factors]: Friedman-cli factor models and selection pillar
[^doc-ops-index]: Friedman-cli operations index
[^doc-presets-datasets]: Friedman-cli presets and datasets reference
[^src-post-est]: Friedman-cli src/pillars/post_estimation.jl
[^mem-favar-est]: MacroEconometricModels src/multivariate/favar/estimation.jl
[^mem-favar-fc]: MacroEconometricModels src/multivariate/favar/forecast.jl
[^mem-favar-analysis]: MacroEconometricModels src/multivariate/favar/analysis.jl
[^mem-qfavar]: MacroEconometricModels src/multivariate/favar/qfavar.jl
[^src-model-views]: Friedman-cli src/output/model_views.jl
[^mem-factor-fhlz]: MacroEconometricModels src/multivariate/factor/fhlz.jl
[^mem-factor-gen]: MacroEconometricModels src/multivariate/factor/generalized.jl
[^mem-factor-struct]: MacroEconometricModels src/multivariate/factor/structural.jl
[^mem-factor-static]: MacroEconometricModels src/multivariate/factor/static.jl
[^mem-factor-dyn]: MacroEconometricModels src/multivariate/factor/dynamic.jl
[^mem-factor-gdfmi1]: MacroEconometricModels src/multivariate/factor/gdfm_i1.jl
[^src-confint-views]: Friedman-cli src/output/confint_views.jl
