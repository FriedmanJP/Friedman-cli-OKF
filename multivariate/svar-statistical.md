---
type: Feature
title: "Statistical and Heteroskedastic SVAR Identification: ICA, Non-Gaussian ML, and Volatility Regimes"
description: "Data-driven structural VAR identification via independent component analysis, non-Gaussian maximum likelihood, higher-order moment GMM, and heteroskedastic volatility regimes."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl
tags: [svar, nongaussian, ica, heteroskedasticity, gmm, identification, multivariate]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:19Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:07Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:07Z", method: "machine-confirmed" }
sources:
  - id: src-mv-identify
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl
    title: "Friedman-cli multivariate identification pillar"
  - id: src-mv-estimate
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl
    title: "Friedman-cli multivariate estimation pillar"
  - id: doc-quickref
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/quickref.md
    title: "Friedman-cli agent quickref"
  - id: doc-ops-index
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/ops-index.md
    title: "Friedman-cli operations index"
  - id: mem-ng-ica
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/nongaussian/ica.jl
    title: "MacroEconometricModels src/multivariate/nongaussian/ica.jl"
  - id: mem-ng-tests
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/nongaussian/tests.jl
    title: "MacroEconometricModels src/multivariate/nongaussian/tests.jl"
---

When theory-based zero, sign, or narrative restrictions from [economic SVAR identification](svar-economic.md) are unavailable or overly restrictive, `frdc` provides 18 statistical and heteroskedastic identification operations that exploit non-Gaussianity, higher-order independence, or time-varying volatility to pin down the structural impact matrix without imposing recursive Cholesky ordering.[^src-mv-identify][^doc-ops-index] Seventeen `identify.*` commands operate post-estimation on a saved `VARModel` handle (`--handle`), while `estimate.multivariate.lms-svar` estimates reduced-form dynamics and Lanne-Meitz-Saikkonen non-Gaussian ML jointly from `--data` (plus `--lags`) or refines an existing `VARModel` via `--handle`.[^src-mv-estimate][^src-mv-identify]

Choose among four methodological families according to the source of identifying variation. First, nonparametric independent component analysis (ICA) and blind-separation methods recover orthogonal shocks by optimizing independence or diagonalizing cumulants and autocovariances: `identify.fastica` (contrast-based FastICA), `identify.jade` (fourth-order cumulant joint diagonalization), `identify.sobi` (lagged autocovariance joint diagonalization across `1..--max-lag`), `identify.dcov` (distance covariance), `identify.hsic` (Gaussian-kernel HSIC), and `identify.cvm` (Cramér-von Mises distance).[^src-mv-identify] In `MEM v2.2.3` (`#1172`), `identify_fastica` (`:symmetric` with `s_p = sign(E[g(ε_p)ε_p - g'(ε_p)])` alignment per Miettinen et al. 2015, and `:deflation`) and `identify_jade` compute exact just-identified `n²` M-estimator sandwich covariance matrices `D⁻¹ Ω D⁻ᵀ / T` (`_ica_just_id_sandwich`, column-equilibrated SVD) via `ForwardDiff.jacobian` on second-moment whitening and contrast/fourth-order cumulant FOCs, while `test_label_stability` (`#1169`) centers and Stine DoF-rescales VAR residuals (`k = ncoefs(model)`) before resampling.[^mem-ng-ica][^mem-ng-tests] Second, parametric non-Gaussian ML estimators sharpen efficiency when marginal shock densities are skewed or heavy-tailed: `identify.pml` (Pearson IV pseudo-ML), `identify.student-t`, `identify.mixture-normal`, `identify.skew-normal`, the unified `identify.nongaussian-ml` dispatcher, and `estimate.multivariate.lms-svar` (supporting `three_step` or `full_ml` with per-shock distributions from `student_t`, `skewed_t`, `mixture_normal_asym`, `pearson_iv`, `skew_normal`, and `ged`).[^src-mv-estimate][^src-mv-identify] Third, heteroskedasticity-based estimators exploit shifts in shock variances via GARCH (`identify.garch`), Markov-switching volatility regimes (`identify.markov-switching`), an external smooth-transition indicator (`identify.smooth-transition`), or a discrete Rigobon regime indicator (`identify.external-volatility`).[^src-mv-identify] Fourth, moment-based GMM estimators cover non-Gaussian coskewness/cokurtosis restrictions (`identify.gmm-moments`) and Lewis (2021) time-varying volatility autocovariances (`identify.lewis-tvv`).[^src-mv-identify]

Because purely statistical identification fixes columns only up to sign and permutation, inspect the resulting impact matrix and shock diagnostics via [reporting and plotting](../infrastructure/reporting-plotting.md) and formal non-Gaussianity or Gaussianity checks in [forecast and SVAR tests](../teststat/forecast-svar-tests.md) before attaching economic labels.[^doc-quickref] Every operation in this group accepts a handle (`VARModel` or data input for `lms-svar`), produces a persistable JLD2 v2 result handle (`--save`), and supports headless plotting (`--save-plot`).[^src-mv-identify][^doc-quickref] Note that `identify.external-volatility` and `identify.smooth-transition` require external `--regime-indicator` or `--transition` vector inputs alongside `--handle`, while parametric ML routines expose `--cov-type` (`auto|hessian|sandwich|opg`; `lms-svar` defaults to `hessian` without `auto`) and `--n-starts` multi-start controls to guard against local optima.[^src-mv-estimate][^src-mv-identify]

# Operations and options

All 18 operations accept handles, produce persistable result handles (`produces_handle=true`), and support headless plotting (`supports_plot=true`). Required flags are marked with `*`.

| Operation | CLI command | Key `--kebab-case` flags (type, default, choices/bounds) | Role (H-/H+/P) |
|---|---|---|---|
| [estimate.multivariate.lms-svar](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate lms-svar` | `--handle` (handle); `--data` (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`, `daily\|weekly\|monthly\|quarterly\|semiannual\|yearly\|mixed\|other`); `--date-col` (string); `--lags` (int, `2`, `>=1`); `--check-stability` (bool, `true`); `--distributions` (array_string: `student_t`, `skewed_t`, `mixture_normal_asym`, `pearson_iv`, `skew_normal`, `ged`); `--method` (symbol, `three_step`, `three_step\|full_ml`); `--cov-type` (symbol, `hessian`, `hessian\|sandwich\|opg`); `--n-starts` (int, `5`, `>=1`); `--max-iter` (int, `500`, `>=1`); `--tol` (float, `>0`); `--shock-names` (array_string) | Accepts handle/data, produces handle, plottable |
| [identify.cvm](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify cvm` | `--handle`* (handle); `--max-iter` (int, `200`, `>=1`); `--n-starts` (int, `3`, `>=1`); `--tol` (float, `1e-06`, `>0`) | Accepts `VARModel`, produces handle, plottable |
| [identify.dcov](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify dcov` | `--handle`* (handle); `--max-iter` (int, `200`, `>=1`); `--tol` (float, `1e-06`, `>0`) | Accepts `VARModel`, produces handle, plottable |
| [identify.external-volatility](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify external-volatility` | `--handle`* (handle); `--regime-indicator`* (handle); `--regime-col` (string); `--regimes` (int, `2`, `>=1`) | Accepts `VARModel`, produces handle, plottable |
| [identify.fastica](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify fastica` | `--handle`* (handle); `--contrast` (symbol, `logcosh`, `logcosh\|exp\|kurtosis`); `--approach` (symbol, `deflation`, `deflation\|symmetric`); `--max-iter` (int, `200`, `>=1`); `--tol` (float, `1e-06`, `>0`) | Accepts `VARModel`, produces handle, plottable |
| [identify.garch](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify garch` | `--handle`* (handle); `--max-iter` (int, `500`, `>=1`); `--tol` (float, `1e-06`, `>0`) | Accepts `VARModel`, produces handle, plottable |
| [identify.gmm-moments](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify gmm-moments` | `--handle`* (handle); `--moments` (symbol, `both`, `coskewness\|cokurtosis\|both`); `--weighting` (symbol, `two_step`, `two_step\|cue`); `--cov-type` (symbol, `sandwich`, `sandwich`); `--hac` (bool, `true`); `--bandwidth` (int, `0`, `>=0`); `--max-iter` (int, `100`, `>=1`); `--tol` (float, `1e-08`, `>0`); `--n-starts` (int, `1`, `>=1`) | Accepts `VARModel`, produces handle, plottable |
| [identify.hsic](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify hsic` | `--handle`* (handle); `--kernel` (symbol, `gaussian`, `gaussian`); `--sigma` (float, `>0`); `--max-iter` (int, `200`, `>=1`); `--tol` (float, `1e-06`, `>0`) | Accepts `VARModel`, produces handle, plottable |
| [identify.jade](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify jade` | `--handle`* (handle); `--max-iter` (int, `100`, `>=1`); `--tol` (float, `1e-06`, `>0`) | Accepts `VARModel`, produces handle, plottable |
| [identify.lewis-tvv](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify lewis-tvv` | `--handle`* (handle); `--n-lags` (int, `5`, `>=1`); `--lags` (array_int); `--weighting` (symbol, `two_step`, `one_step\|two_step\|cue`); `--hac` (bool, `true`); `--bandwidth` (int, `0`, `>=0`); `--n-starts` (int, `10`, `>=1`); `--max-iter` (int, `100`, `>=1`); `--tol` (float, `1e-08`, `>0`) | Accepts `VARModel`, produces handle, plottable |
| [identify.markov-switching](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify markov-switching` | `--handle`* (handle); `--n-regimes` (int, `2`, `>=1`); `--max-iter` (int, `500`, `>=1`); `--tol` (float, `1e-06`, `>0`); `--n-starts` (int, `5`, `>=1`) | Accepts `VARModel`, produces handle, plottable |
| [identify.mixture-normal](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify mixture-normal` | `--handle`* (handle); `--max-iter` (int, `500`, `>=1`); `--tol` (float, `1e-06`, `>0`); `--cov-type` (symbol, `auto`, `auto\|hessian\|sandwich\|opg`); `--n-starts` (int, `5`, `>=1`); `--n-components` (int, `2`, `>=1`); `--asymmetric` (bool, `false`) | Accepts `VARModel`, produces handle, plottable |
| [identify.nongaussian-ml](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify nongaussian-ml` | `--handle`* (handle); `--max-iter` (int, `500`, `>=1`); `--tol` (float, `1e-06`, `>0`); `--cov-type` (symbol, `auto`, `auto\|hessian\|sandwich\|opg`); `--n-starts` (int, `5`, `>=1`); `--distribution` (symbol, `student_t`, `student_t\|mixture_normal\|mixture_normal_asym\|pml\|skew_normal`); `--asymmetric` (bool, `false`) | Accepts `VARModel`, produces handle, plottable |
| [identify.pml](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify pml` | `--handle`* (handle); `--max-iter` (int, `500`, `>=1`); `--tol` (float, `1e-06`, `>0`); `--cov-type` (symbol, `auto`, `auto\|hessian\|sandwich\|opg`); `--n-starts` (int, `5`, `>=1`) | Accepts `VARModel`, produces handle, plottable |
| [identify.skew-normal](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify skew-normal` | `--handle`* (handle); `--max-iter` (int, `500`, `>=1`); `--tol` (float, `1e-06`, `>0`); `--cov-type` (symbol, `auto`, `auto\|hessian\|sandwich\|opg`); `--n-starts` (int, `5`, `>=1`) | Accepts `VARModel`, produces handle, plottable |
| [identify.smooth-transition](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify smooth-transition` | `--handle`* (handle); `--transition`* (handle); `--transition-col` (string); `--max-iter` (int, `500`, `>=1`); `--tol` (float, `1e-06`, `>0`) | Accepts `VARModel`, produces handle, plottable |
| [identify.sobi](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify sobi` | `--handle`* (handle); `--max-lag` (int, `12`, `>=1`); `--max-iter` (int, `100`, `>=1`); `--tol` (float, `1e-06`, `>0`) | Accepts `VARModel`, produces handle, plottable |
| [identify.student-t](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify student-t` | `--handle`* (handle); `--max-iter` (int, `500`, `>=1`); `--tol` (float, `1e-06`, `>0`); `--cov-type` (symbol, `auto`, `auto\|hessian\|sandwich\|opg`); `--n-starts` (int, `5`, `>=1`) | Accepts `VARModel`, produces handle, plottable |

# Examples

```bash
# Simulate a non-Gaussian VAR(1), fit a reduced-form VAR, and compare ICA vs non-Gaussian ML
frdc data simulate --dgp nongaussian_var --n-obs 300 --seed 42 --save ng_data.jld2
frdc estimate multivariate var --data ng_data.jld2 --lags 1 --save ws.jld2#var1
frdc identify fastica --handle ws.jld2#var1 --contrast logcosh --approach symmetric --save ws.jld2#fastica
frdc identify dcov --handle ws.jld2#var1 --max-iter 200 --save ws.jld2#dcov
frdc identify nongaussian-ml --handle ws.jld2#var1 --distribution student_t --cov-type sandwich --n-starts 5 --save ws.jld2#ngml

# Joint Lanne-Meitz-Saikkonen ML directly from data with asymmetric shock distributions
frdc estimate multivariate lms-svar --data ng_data.jld2 --lags 1 --method full_ml --distributions student_t --cov-type sandwich --save ws.jld2#lms

# Heteroskedastic identification on simulated volatility regimes
frdc data simulate --dgp heteroskedastic_var --n-obs 300 --seed 42 --save hv_data.jld2
frdc estimate multivariate var --data hv_data.jld2 --lags 1 --save hv_ws.jld2#var1
frdc identify markov-switching --handle hv_ws.jld2#var1 --n-regimes 2 --n-starts 5 --save hv_ws.jld2#ms --save-plot ms_svar.svg
frdc identify lewis-tvv --handle hv_ws.jld2#var1 --n-lags 5 --weighting two_step --save hv_ws.jld2#tvv
```

# See also

* [Economic SVAR Identification](svar-economic.md) - theory-driven zero, sign, narrative, proxy, and max-share identification on `VARModel` and `BVARPosterior`.
* [Reduced-Form VAR Estimation](var.md) - prerequisite reduced-form `VARModel` estimation and lag selection.
* [Forecast and SVAR Tests](../teststat/forecast-svar-tests.md) - normality, independence, heteroskedasticity, and shock-identification diagnostics.
* [Impulse Responses, FEVD, and Forecasting](innovation-forecast.md) - compute `irf`, `fevd`, and `hd` from identified structural handles.
* [Stochastic Volatility and GARCH](../timeseries/volatility.md) - univariate conditional-volatility modeling related to heteroskedastic identification.

[^src-mv-identify]: Friedman-cli multivariate identification pillar
[^src-mv-estimate]: Friedman-cli multivariate estimation pillar
[^doc-quickref]: Friedman-cli agent quickref
[^doc-ops-index]: Friedman-cli operations index
[^mem-ng-ica]: MacroEconometricModels src/multivariate/nongaussian/ica.jl
[^mem-ng-tests]: MacroEconometricModels src/multivariate/nongaussian/tests.jl
