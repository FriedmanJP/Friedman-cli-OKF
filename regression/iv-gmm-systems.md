---
type: Feature
title: "Instrumental Variables, GMM, Simulated Method of Moments, SUR, and 3SLS Systems"
description: "Single-equation k-class IV (2SLS, LIML, Fuller), Hansen GMM and simulated method of moments, Lanne-Luoto non-Gaussian SVAR GMM with moment selection, PVAR Andrews-Lu MMSC, and SUR/3SLS equation systems."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl
tags: [regression, iv, 2sls, liml, gmm, smm, sur, 3sls, lanne-luoto, mmsc]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:10Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:22Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:45:34Z", method: "machine-confirmed" }
sources:
  - id: src-reg-cross
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl
    title: "Friedman-cli src/pillars/regression_cross.jl source"
  - id: src-reg-panel-gmm
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl
    title: "Friedman-cli src/pillars/regression_panel_gmm.jl source"
  - id: src-post-est-helpers
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation_helpers.jl
    title: "Friedman-cli src/pillars/post_estimation_helpers.jl source"
  - id: src-reg-guards
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_guards.jl
    title: "Friedman-cli src/pillars/regression_guards.jl source"
  - id: src-model-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/model_views.jl
    title: "Friedman-cli src/output/model_views.jl source"
  - id: src-confint-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/confint_views.jl
    title: "Friedman-cli src/output/confint_views.jl source"
  - id: mem-systems-types
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/regression/systems/types.jl
    title: "MacroEconometricModels.jl src/regression/systems/types.jl"
  - id: mem-lanne-luoto
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/nongaussian/lanne_luoto_moments.jl
    title: "MacroEconometricModels.jl src/multivariate/nongaussian/lanne_luoto_moments.jl"
  - id: doc-datasets
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/presets-and-datasets.md
    title: "Friedman-cli presets and bundled datasets reference"
---

Endogenous single-equation regression uses `estimate.regression.iv` when instruments are excluded linear predictors (`--endog` and `--instruments` both required, `--exog` optional), supporting `tsls`/`2sls`, `liml`, `fuller` (`--fuller-a`), and scalar `kclass` (`--k-class`) with classical, `hc0`-`hc3`, or `cluster` covariance and `95%` intervals.[^src-reg-cross] Pair IV estimates with the weak-instrument, overidentification, and endogeneity suite in [specification and IV tests](../teststat/specification-iv.md). For nonlinear or general moment conditions (`linear_iv`, `poisson`, `logit`, `mean_var`), use `estimate.regression.gmm` with `identity`, `optimal`, `two_step` (default), `iterated`, or `cue` weighting, optional Bartlett-HAC covariance (`--hac true`, `--bandwidth 0` for Andrews auto), box `--bounds`, and `--endogenous` 1-based indices for first-stage F diagnostics.[^src-reg-panel-gmm]

When moments cannot be evaluated analytically, `estimate.regression.smm` simulates `ar1` (default), `ma1`, or `normal_iid` processes with common random numbers (`--sim-ratio`, `--burn`, `--moment-lags`).[^src-reg-panel-gmm] For structural time-series identification via higher-order moments, `estimate.regression.lanne-luoto-gmm` and `select.gmm-moments` accept either a saved `VARModel` (`--handle`) or raw multivariate `--data` (fitting a VAR automatically when `--handle` is omitted) and identify `b_model` or `a_model` shocks using `msc_rmsc` (default), `rmsc_seq`, or `none` moment selection.[^src-reg-panel-gmm] On saved `PVARModel` handles from [PVAR and SVARMA](../multivariate/pvar-svarma.md), `select.gmm-mmsc` reports Andrews-Lu MMSC-AIC/BIC/HQIC lag and moment criteria (`--hq-criterion 2.1`).[^src-reg-panel-gmm]

Multi-equation linear systems split into `estimate.regression.sur` (Zellner Feasible GLS with optional `--iterate` to MLE and linear cross-equation restrictions `--restrict '{"R":[[...]],"q":[...]}'`) for exogenous regressors with correlated disturbances, and `estimate.regression.3sls` for simultaneous equations requiring `--instrument-cols` either as a flat `common` list or per-equation nested arrays under `--instruments perequation`.[^src-reg-cross] In `frdc` v2.1.1 (`MacroEconometricModels` `v2.2.2`), both `SURModel` and `ThreeSLSModel` support `predict` (in-sample 0-arg `m.fitted` and out-of-sample multi-equation JSON array-of-matrices `--newdata '[[[...]], [[...]]]'` via `_pe_load_system_newdata` in `src/pillars/post_estimation_helpers.jl`) and `report --conf-level`.[^src-post-est-helpers][^mem-systems-types] In `frdc v2.1.2`, `estimate.regression.iv` wraps estimation in `_rc_guarded_fit` (`:omit` policy, warning on equilibrated `cond(X) > 1e7` and omitted collinear terms), `estimate.regression.lanne-luoto-gmm` and `select.gmm-moments` enforce closed `:kernel` `choices` (`bartlett`, `parzen`, `qs`, `quadratic_spectral`, `tukey_hanning`; note `estimate.regression.gmm` exposes `--hac`/`--bandwidth` without a `--kernel` flag), `GMMModel` and `SMMModel` emit a `fit` table view alongside `result`, and `LanneLuotoGMMResult` preserves its native `68%` (`DEFAULT_CI_MACRO`) interval parity because `MEM.report` lacks a `conf_level` keyword so `_report_supports_conf_level` leaves `default_coef_conf_level` unset.[^src-reg-cross][^src-reg-guards][^src-reg-panel-gmm][^src-model-views][^src-confint-views][^mem-lanne-luoto] All eight ops except `select.gmm-mmsc` produce serializable handles and support `plot`, and `:mroz` provides classic female labor-supply IV instruments alongside `:nile` for SMM time-series benchmarks.[^doc-datasets]

# Operations and options

| Operation (`op.id`) | CLI command | Key flags (defaults, choices, bounds) | Handle / Plot |
| :--- | :--- | :--- | :--- |
| [estimate.regression.iv](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression iv` | `--data` (REQ), `--depvar` (REQ), `--exog` (`[]`), `--endog` (REQ), `--instruments` (REQ), `--intercept` (`true`), `--method` (`tsls`; `tsls`/`2sls`/`liml`/`fuller`/`kclass`), `--k-class`, `--fuller-a` (`1`), `--cov-type` (`hc1`; `ols`/`hc0`/`hc1`/`hc2`/`hc3`/`cluster`), `--clusters`, `--conf-level` (`0.95`, `(0,1)`) | Produces handle; plot |
| [estimate.regression.gmm](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc estimate regression gmm` | `--data` (REQ), `--depvar` (REQ), `--moment-spec` (`linear_iv`; `linear_iv`/`poisson`/`logit`/`mean_var`), `--indepvars`, `--instruments`, `--intercept` (`true`), `--theta0`, `--weighting` (`two_step`; `identity`/`optimal`/`two_step`/`iterated`/`cue`), `--max-iter` (`100`, `>=1`), `--tol` (`>0`), `--hac` (`true`), `--bandwidth` (`0`, `>=0`), `--bounds` (JSON), `--endogenous` (`array_int`), `--conf-level` (`0.95`, `(0,1)`) | Produces handle; plot |
| [estimate.regression.smm](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc estimate regression smm` | `--data` (REQ), `--cols`, `--model` (`ar1`; `ar1`/`ma1`/`normal_iid`), `--moment-lags` (`2`, `>=1`), `--theta0`, `--sim-ratio` (`5`, `>=1`), `--burn` (`100`, `>=0`), `--weighting` (`two_step`; `identity`/`two_step`/`iterated`), `--bounds` (JSON), `--hac` (`true`), `--bandwidth` (`0`, `>=0`), `--max-iter` (`1000`, `>=1`), `--tol` (`>0`) | Produces handle; plot |
| [estimate.regression.lanne-luoto-gmm](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc estimate regression lanne-luoto-gmm` | `--handle` or `--data`, `--cols`, `--lags` (`>=1`), `--check-stability` (`true`), `--form` (`b_model`; `b_model`/`a_model`), `--weighting` (`two_step`; `two_step`/`iterated`/`cue`), `--asym-pairs` (JSON), `--sym-pairs` (JSON), `--moment-selection` (`msc_rmsc`; `msc_rmsc`/`rmsc_seq`/`none`), `--kernel` (`bartlett`; `bartlett`/`parzen`/`qs`/`quadratic_spectral`/`tukey_hanning`), `--bandwidth` (`auto`), `--max-iter` (`100`, `>=1`), `--tol` (`1e-7`, `>0`), `--n-starts` (`5`, `>=1`), `--shock-names` | Accepts/produces handle; plot |
| [estimate.regression.sur](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression sur` | `--data` (REQ), `--equations` (REQ, JSON array of `{depvar,indepvars,name?,intercept?}`), `--intercept` (`true`), `--iterate` (`false`), `--max-iter` (`100`, `>=1`), `--tol` (`>0`), `--restrict` (JSON `{R,q}`), `--eqnames`, `--conf-level` (`0.95`, `(0,1)`) | Produces handle; plot |
| [estimate.regression.3sls](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression 3sls` | `--data` (REQ), `--equations` (REQ, JSON), `--instrument-cols` (REQ, JSON), `--intercept` (`true`), `--instruments` (`common`; `common`/`perequation`), `--eqnames`, `--conf-level` (`0.95`, `(0,1)`) | Produces handle; plot |
| [select.gmm-moments](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc select gmm-moments` | `--handle` or `--data`, `--cols`, `--lags` (`>=1`), `--check-stability` (`true`), `--form` (`b_model`; `b_model`/`a_model`), `--weighting` (`two_step`; `two_step`/`iterated`/`cue`), `--method` (`msc_rmsc`; `msc_rmsc`/`rmsc_seq`), `--kernel` (`bartlett`; `bartlett`/`parzen`/`qs`/`quadratic_spectral`/`tukey_hanning`), `--bandwidth` (`auto`), `--alpha` (`0.05`, `(0,1)`), `--max-iter` (`100`, `>=1`), `--tol` (`1e-7`, `>0`), `--n-starts` (`5`, `>=1`), `--fixed-sym-pairs`, `--fixed-asym-pairs` | Accepts/produces handle; plot |
| [select.gmm-mmsc](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc select gmm-mmsc` | `--handle` (REQ, `PVARModel`), `--hq-criterion` (`2.1`) | Table only; no plot |

# Examples

```bash
# 2SLS and Fuller k-class IV on :mroz (married women labor supply, working subsample)
frdc data dropna --handle :mroz --vars lwage,educ,exper,expersq,motheduc,fatheduc --save mroz_w.jld2
frdc estimate regression iv --data mroz_w.jld2 --depvar lwage \
  --exog exper,expersq --endog educ --instruments motheduc,fatheduc \
  --method fuller --cov-type hc1 --save iv_fuller.jld2

# Two-step linear-IV GMM with Andrews automatic HAC bandwidth
frdc estimate regression gmm --data mroz_w.jld2 --depvar lwage \
  --indepvars exper,expersq,educ --instruments exper,expersq,motheduc,fatheduc \
  --moment-spec linear_iv --weighting two_step --save gmm_wage.jld2

# Simulated Method of Moments AR(1) fit on annual :nile flows
frdc estimate regression smm --data :nile --model ar1 --sim-ratio 5 --weighting two_step --save smm_nile.jld2

# Iterated Zellner SUR with cross-equation restriction test on :stackloss
frdc estimate regression sur --data :stackloss \
  --equations '[{"name":"loss","depvar":"stack.loss","indepvars":["Air.Flow","Water.Temp"]},{"name":"conc","depvar":"Acid.Conc.","indepvars":["Air.Flow","Water.Temp"]}]' \
  --iterate --save sur_plant.jld2
```

# See also

* [OLS/WLS Regression, LASSO, Ridge, Elastic Net, and Variable Selection](linear-penalized.md) - exogenous linear baselines and regularized predictors.
* [Fixed-Effects, Random-Effects, First-Difference, Panel IV, and Binary Panel Estimators](panel.md) - FE-IV, RE-IV, FD-IV, Hausman-Taylor, and dynamic panel GMM.
* [Specification and IV Tests](../teststat/specification-iv.md) - weak-IV, Sargan-Hansen, and endogeneity diagnostics.
* [Statistical SVAR Identification](../multivariate/svar-statistical.md) - complementary ICA, heteroskedasticity, and non-Gaussian SVAR estimators.
* [PVAR and SVARMA](../multivariate/pvar-svarma.md) - fitting `PVARModel` handles consumed by `select.gmm-mmsc`.

[^src-reg-cross]: Friedman-cli src/pillars/regression_cross.jl source
[^src-reg-panel-gmm]: Friedman-cli src/pillars/regression_panel_gmm.jl source
[^src-post-est-helpers]: Friedman-cli src/pillars/post_estimation_helpers.jl source
[^src-reg-guards]: Friedman-cli src/pillars/regression_guards.jl source
[^src-model-views]: Friedman-cli src/output/model_views.jl source
[^src-confint-views]: Friedman-cli src/output/confint_views.jl source
[^mem-systems-types]: MacroEconometricModels.jl src/regression/systems/types.jl
[^mem-lanne-luoto]: MacroEconometricModels.jl src/multivariate/nongaussian/lanne_luoto_moments.jl
[^doc-datasets]: Friedman-cli presets and bundled datasets reference
