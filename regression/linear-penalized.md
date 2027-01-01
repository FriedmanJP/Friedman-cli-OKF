---
type: Feature
title: "OLS/WLS Regression, LASSO, Ridge, Elastic Net, and Variable Selection"
description: "Cross-sectional OLS and WLS regression with HC0-HC3, clustered, and Conley spatial-temporal SEs, coordinate-descent LASSO/ridge/elastic-net regularization, and stepwise or Hendry GETS variable selection."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl
tags: [regression, ols, wls, lasso, ridge, elastic-net, variable-selection, gets, conley]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:22Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:22Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:48:35Z", method: "machine-confirmed" }
sources:
  - id: src-reg-cross
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl
    title: "Friedman-cli src/pillars/regression_cross.jl source"
  - id: src-reg-panel-gmm
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl
    title: "Friedman-cli src/pillars/regression_panel_gmm.jl source"
  - id: src-reg-guards
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_guards.jl
    title: "Friedman-cli src/pillars/regression_guards.jl source"
  - id: src-model-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/model_views.jl
    title: "Friedman-cli src/output/model_views.jl source"
  - id: src-error-policy
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/error_policy.jl
    title: "Friedman-cli src/output/error_policy.jl source"
  - id: mem-penalized
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/regression/linear/penalized.jl
    title: "MacroEconometricModels.jl src/regression/linear/penalized.jl"
  - id: doc-recipes
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/recipes.md
    title: "Friedman-cli canonical agent recipes"
  - id: doc-datasets
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/presets-and-datasets.md
    title: "Friedman-cli presets and bundled datasets reference"
---

Cross-sectional linear modeling in `frdc` requires an explicit `--depvar` target column (name or 1-based index) on every estimation and selection command, with `--indepvars` defaulting to the remaining numeric columns while skipping calendar/time indices when other regressors exist.[^src-reg-cross][^src-reg-panel-gmm] `estimate.regression.reg` fits OLS or WLS (via `--weights`) with a `95%` confidence-interval default (`--conf-level 0.95`), an intercept prepended by default (`--intercept true`), and seven `--cov-type` options: `ols`, `hc0`, `hc1` (default), `hc2`, `hc3`, `cluster` (requiring `--clusters`), and spatial or spatial-temporal `conley` (using `--coords`, `--cutoff`, `--conley-kernel`, `--conley-metric`, optional `--time-col` and `--time-cutoff`, and `--conley-psd`).[^src-reg-cross] Note that `estimate.regression.reg` does not expose `hc4`, Newey-West, or Driscoll-Kraay flags directly: panel Driscoll-Kraay and PCSE covariances live on [panel regression](panel.md) (`estimate.regression.panel-reg` and `panel-iv`), while time-series Newey-West and VARHAC covariances are computed via `math.vcov` in [math kernels](../infrastructure/math-kernels.md).

When predictor counts grow large or regressors exhibit collinearity, choose between shrinkage and discrete subset selection.[^src-reg-cross][^src-reg-panel-gmm] Penalized estimators (`lasso`, `ridge`, `elastic-net`) default to `--intercept false`, standardize predictors (`--standardize true`), solve coordinate descent along a `--nlambda` grid (`--lambda cv` by default, or a numeric scalar or comma-separated grid) selected by `cv`, `aic`, `bic`, or `ebic`, and support `--cv timeseries` for ordered macro series; `lasso` and `elastic-net` further accept `--adaptive` (`--adaptive-gamma`) and `--post` unpenalized OLS refits on the active set.[^src-reg-cross] Use `select.variables` when you want discrete model discovery across `forward`, `backward`, `bidirectional` (default), `best_subset`, or Hendry General-to-Specific (`gets`) with Breusch-Godfrey residual diagnostics (`--diag-level`, `--bg-lags`) and forced `--keep` indices.[^src-reg-panel-gmm]

In `frdc v2.1.2`, `estimate.regression.reg` passes `sqrt.(w) .* X` (for valid non-negative WLS weights) into `_rc_guarded_fit` (`src/pillars/regression_guards.jl`), which column-equilibrates `X` and evaluates its 2-norm SVD condition number (`check_design_conditioning`, threshold `max_cond = 1e7`) — under `--collinearity error`, `cond_eq > 1e7` (or a zero column) throws `model/singular` (exit `5`, `retryable: false`, `fixable_by_args: true`), whereas `--collinearity omit` emits a warning routed to `envelope.warnings` — and then calls `warn_omitted_collinear_terms!` after fitting.[^src-reg-cross][^src-reg-guards][^src-error-policy] `RegModel` tables run through `_enrich_omitted_and_se_guard` (`src/output/model_views.jl`), exposing an `omitted` boolean column, masking omitted `estimate`/`std_error`/`stat`/`p_value`/`ci_lower`/`ci_upper` cells as RFC 8259 `null` with 0-based `nonfinite` entries, and warning while masking `stat`/`p_value` on active rows with `std_error == 0.0`.[^src-model-views] Under `MacroEconometricModels v2.2.3`, `estimate_elastic_net` scales `eff_min_ratio = lambda_min_ratio * max(α, 1e-3)` to remove the ridge `α -> 0` `lambda_min` cliff, and Adaptive LASSO (`_weights`) internally standardizes columns to unit variance with a dimensionless ridge first stage so weights remain equivariant even with `--no-standardize`.[^mem-penalized]

Fitted `RegModel` handles from `estimate.regression.reg` flow directly into post-estimation [VIF and influence diagnostics](nonparametric-diagnostics.md), wild-cluster bootstrap and spatial covariance re-evaluation via `math.wild-cluster` and `math.conley-se`, and [reporting and plotting](../infrastructure/reporting-plotting.md) (all five operations in this concept produce serializable handles and support `plot`).[^src-reg-cross][^src-reg-panel-gmm] Note that the bundled `:stackloss` dataset uses dot-separated column names (`stack.loss`, `Air.Flow`, `Water.Temp`, `Acid.Conc.`), and `:us_counties` ships `lat`/`lon` centroids for Conley spatial inference.[^doc-recipes][^doc-datasets]

# Operations and options

| Operation (`op.id`) | CLI command | Key flags (defaults, choices, bounds) | Handle / Plot |
| :--- | :--- | :--- | :--- |
| [estimate.regression.reg](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression reg` | `--data` (REQ), `--depvar` (REQ), `--indepvars`, `--intercept` (`true`), `--cov-type` (`hc1`; `ols`/`hc0`/`hc1`/`hc2`/`hc3`/`cluster`/`conley`), `--weights`, `--clusters`, `--coords`, `--cutoff` (`0`), `--conley-kernel` (`bartlett`; `bartlett`/`uniform`), `--conley-metric` (`euclidean`; `euclidean`/`haversine`), `--time-col`, `--time-cutoff` (`0`, `>=0`), `--conley-psd` (`true`), `--collinearity` (`omit`; `omit`/`error`), `--conf-level` (`0.95`, `(0,1)`) | Produces `RegModel`; plot |
| [estimate.regression.lasso](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression lasso` | `--data` (REQ), `--depvar` (REQ), `--indepvars`, `--intercept` (`false`), `--lambda` (`cv`), `--nlambda` (`100`, `>=1`), `--lambda-min-ratio` (`0.0001`, `>0`), `--selection` (`cv`; `cv`/`aic`/`bic`/`ebic`), `--cv` (`kfold`; `kfold`/`timeseries`), `--nfolds` (`10`, `>=1`), `--standardize` (`true`), `--tol` (`1e-9`, `>0`), `--maxit` (`100000`, `>=1`), `--adaptive` (`false`), `--adaptive-gamma` (`1`), `--post` (`false`) | Produces handle; plot |
| [estimate.regression.ridge](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression ridge` | `--data` (REQ), `--depvar` (REQ), `--indepvars`, `--intercept` (`false`), `--lambda` (`cv`), `--nlambda` (`100`, `>=1`), `--lambda-min-ratio` (`0.0001`, `>0`), `--selection` (`cv`; `cv`/`aic`/`bic`/`ebic`), `--cv` (`kfold`; `kfold`/`timeseries`), `--nfolds` (`10`, `>=1`), `--standardize` (`true`), `--tol` (`1e-9`, `>0`), `--maxit` (`100000`, `>=1`) | Produces handle; plot |
| [estimate.regression.elastic-net](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression elastic-net` | `--data` (REQ), `--depvar` (REQ), `--indepvars`, `--intercept` (`false`), `--alpha` (`0.5`, `[0,1]`), `--lambda` (`cv`), `--nlambda` (`100`, `>=1`), `--lambda-min-ratio` (`0.0001`, `>0`), `--selection` (`cv`; `cv`/`aic`/`bic`/`ebic`), `--cv` (`kfold`; `kfold`/`timeseries`), `--nfolds` (`10`, `>=1`), `--standardize` (`true`), `--tol` (`1e-9`, `>0`), `--maxit` (`100000`, `>=1`), `--adaptive` (`false`), `--adaptive-gamma` (`1`), `--post` (`false`) | Produces handle; plot |
| [select.variables](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc select variables` | `--data` (REQ), `--depvar` (REQ), `--indepvars`, `--intercept` (`true`), `--method` (`bidirectional`; `forward`/`backward`/`bidirectional`/`best_subset`/`gets`), `--criterion` (`pvalue`; `pvalue`/`aic`/`bic`), `--p-enter` (`0.05`, `(0,1)`), `--p-remove` (`0.1`, `(0,1)`), `--p-gets` (`0.05`, `(0,1)`), `--diag-level` (`0.05`, `(0,1)`), `--bg-lags` (`1`, `>=1`), `--keep` (`array_int`, 1-based) | Produces handle; plot |

# Examples

```bash
# OLS on bundled :stackloss (note literal dot in stack.loss) with HC1 95% CIs
frdc estimate regression reg --data :stackloss --depvar stack.loss --save ols.jld2

# Spatial Conley HAC regression on 2022 US county data using haversine distance (km)
frdc estimate regression reg --data :us_counties --depvar log_pc_income \
  --indepvars unemp_rate,mfg_plants,population \
  --cov-type conley --coords lat,lon --cutoff 250 --conley-metric haversine --save county_ols.jld2

# Adaptive post-LASSO with BIC selection and elastic-net mixing
frdc estimate regression lasso --data :stackloss --depvar stack.loss \
  --intercept --selection bic --adaptive --post --save lasso.jld2
frdc estimate regression elastic-net --data :stackloss --depvar stack.loss \
  --alpha 0.5 --lambda 0.1,0.5,1.0 --save enet.jld2

# Hendry GETS variable selection on :stackloss
frdc select variables --data :stackloss --depvar stack.loss \
  --method gets --p-gets 0.05 --diag-level 0.05 --save gets.jld2
```

# See also

* [Kernel Regression, LOWESS, Kernel Density Estimation, VIF, and Influence Diagnostics](nonparametric-diagnostics.md) - multicollinearity and Belsley-Kuh-Welsch influence diagnostics on saved `RegModel` handles.
* [Instrumental Variables, GMM, Simulated Method of Moments, SUR, and 3SLS Systems](iv-gmm-systems.md) - endogeneity-consistent 2SLS/LIML, moment estimators, and multi-equation systems.
* [Quantile, Huber/MM Robust, Tobit, Truncated, and Heckman Selection Regression](censored-robust.md) - outlier-resistant, quantile, censored, and selection-corrected alternatives to OLS.
* [Fixed-Effects, Random-Effects, First-Difference, Panel IV, and Binary Panel Estimators](panel.md) - panel regressions with Driscoll-Kraay, PCSE, twoway clustering, and HDFE absorption.
* [Math Kernels](../infrastructure/math-kernels.md) - standalone `math.vcov`, `math.conley-se`, and `math.wild-cluster` covariance engines.

[^src-reg-cross]: Friedman-cli src/pillars/regression_cross.jl source
[^src-reg-panel-gmm]: Friedman-cli src/pillars/regression_panel_gmm.jl source
[^src-reg-guards]: Friedman-cli src/pillars/regression_guards.jl source
[^src-model-views]: Friedman-cli src/output/model_views.jl source
[^src-error-policy]: Friedman-cli src/output/error_policy.jl source
[^mem-penalized]: MacroEconometricModels.jl src/regression/linear/penalized.jl
[^doc-recipes]: Friedman-cli canonical agent recipes
[^doc-datasets]: Friedman-cli presets and bundled datasets reference
