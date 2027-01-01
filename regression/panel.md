---
type: Feature
title: "Fixed-Effects, Random-Effects, First-Difference, Panel IV, and Binary Panel Estimators"
description: "Static and dynamic linear panel estimators (FE, RE, FD, Between, CRE, Arellano-Bond, Blundell-Bond, HDFE absorption), panel IV and Hausman-Taylor, and binary panel logit/probit with Mundlak CRE and Gauss-Hermite quadrature."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl
tags: [regression, panel, fixed-effects, hdfe, arellano-bond, blundell-bond, hausman-taylor, driscoll-kraay]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:10Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:22Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:45:34Z", method: "machine-confirmed" }
sources:
  - id: src-reg-panel-gmm
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl
    title: "Friedman-cli src/pillars/regression_panel_gmm.jl source"
  - id: src-reg-guards
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_guards.jl
    title: "Friedman-cli src/pillars/regression_guards.jl source"
  - id: src-model-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/model_views.jl
    title: "Friedman-cli src/output/model_views.jl source"
  - id: src-confint-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/confint_views.jl
    title: "Friedman-cli src/output/confint_views.jl source"
  - id: mem-panel-est
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/regression/panel/estimation.jl
    title: "MacroEconometricModels.jl src/regression/panel/estimation.jl"
  - id: mem-summary-rpt
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/reporting/summary.jl
    title: "MacroEconometricModels.jl src/reporting/summary.jl"
  - id: mem-cointreg-types
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/timeseries/cointreg/types.jl
    title: "MacroEconometricModels.jl src/timeseries/cointreg/types.jl"
  - id: mem-ardl-types
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/timeseries/ardl/types.jl
    title: "MacroEconometricModels.jl src/timeseries/ardl/types.jl"
  - id: doc-recipes
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/recipes.md
    title: "Friedman-cli canonical agent recipes"
  - id: doc-datasets
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/presets-and-datasets.md
    title: "Friedman-cli presets and bundled datasets reference"
---

All four panel estimators accept `.csv`, `.tsv`, `.json`, saved `.jld2` `PanelData`, DAG `$node` references, or bundled panel datasets (`:grunfeld`, `:nls_wages`, `:pwt`, `:ddcg`, `:mpdta`); `--id-col` and `--time-col` are inferred automatically when stored in `PanelData` metadata.[^src-reg-panel-gmm][^doc-datasets] `estimate.regression.panel-reg` is the workhorse linear panel engine, covering static within/random/difference/between/Mundlak estimators (`fe`, `re`, `fd`, `between`, `cre`), dynamic GMM (`ab` Arellano-Bond, `bb` Blundell-Bond with `--collapse`, `--min-lag-endo`, `--max-lag-endo`, and `--pca-instruments`), multi-way high-dimensional fixed-effect absorption (`--absorb`, `--drop-singletons`, `--hdfe-tol`, `--hdfe-maxiter`, `--hdfe-accel`), Prais-Winsten `--ar1` FGLS (`none`, `common`, `panel_specific`), and panel covariances (`ols`, `cluster` default, `twoway`, `driscoll_kraay` with `--bandwidth`, and `pcse` with `--pcse-unbalanced`).[^src-reg-panel-gmm]

For endogenous time-varying or time-invariant regressors in panel data, use `estimate.regression.panel-iv` with `--model fe` (default), `re`, `fd`, or `hausman_taylor` (distinguishing `--time-invariant-exog` from `--time-invariant-endog`) and `ols`, `cluster`, `twoway`, or `driscoll_kraay` covariance.[^src-reg-panel-gmm] Binary outcomes use `estimate.regression.panel-logit` (`pooled`, conditional Chamberlain `fe`, `re`, or Mundlak `cre`) or `estimate.regression.panel-probit` (`pooled`, `re`, or `cre` — no unconditional `fe` probit due to the incidental-parameters problem); both integrate random effects with `--n-quadrature` Gauss-Hermite nodes (default `12`) and feed directly into `regression.marginal-effects` in [discrete choice and count models](discrete-count.md).[^src-reg-panel-gmm]

All four panel estimators produce serializable handles and support `plot`, while `estimate.regression.panel-reg` defaults to `--conf-level 0.95`.[^src-reg-panel-gmm][^doc-recipes] In `frdc v2.1.2`, `estimate.regression.panel-reg` runs `check_design_conditioning` on finite regressor rows (rejecting `cond_eq > 1e7` with `model/singular`, exit `5`, under `--collinearity error`, or warning otherwise), calls `warn_omitted_collinear_terms!`, and renders `PanelRegModel` through `_enrich_omitted_and_se_guard` (adding `omitted`, RFC 8259 `null` + `nonfinite` masking, and active zero-SE warnings), while `panel-logit` and `panel-probit` enforce closed `--cov-type` choices (`ols`, `mle`, `cluster`).[^src-reg-panel-gmm][^src-reg-guards][^src-model-views] Under `MacroEconometricModels v2.2.3`, random-effects estimation (`model = :re`) prunes zero-within-variance (time-invariant) columns before the internal FE matrix inversion and DoF count (`dof_fe = max(n - N - k_tv, 1)`), and twoway/HDFE Prais-Winsten AR(1) FGLS projects exact Prais-Winsten non-entity FE dummies via pivoted QR (`_prais_winsten_absorb_fe`, throwing `ArgumentError` if total dummy columns exceed `2000`).[^mem-panel-est] Related panel long-run models (`PMGModel`, `PanelCointRegModel`) keep `68%` (`DEFAULT_CI_MACRO`) JSON-to-report parity because their `MEM.report` methods lack a `conf_level` keyword, so `_report_supports_conf_level` leaves `default_coef_conf_level` unset.[^src-confint-views][^mem-summary-rpt][^mem-cointreg-types][^mem-ardl-types] Use [panel operations](../data/panel-ops.md) to verify balance, build lags, or drop singletons beforehand, and [panel unit-root and cointegration tests](../teststat/panel-tests.md) when `T` is large enough for non-stationarity concerns.

# Operations and options

| Operation (`op.id`) | CLI command | Key flags (defaults, choices, bounds) | Handle / Plot |
| :--- | :--- | :--- | :--- |
| [estimate.regression.panel-reg](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc estimate regression panel-reg` | `--data` (REQ), `--depvar` (REQ), `--id-col`, `--time-col`, `--indepvars` (`[]`), `--model` (`fe`; `fe`/`re`/`fd`/`between`/`cre`/`ab`/`bb`), `--twoway` (`false`), `--absorb` (`[]`), `--hdfe-tol` (`1e-8`, `>0`), `--hdfe-maxiter` (`1000`, `>=1`), `--hdfe-accel` (`true`), `--collinearity` (`omit`; `omit`/`error`), `--drop-singletons` (`true`), `--cov-type` (`cluster`; `ols`/`cluster`/`twoway`/`driscoll_kraay`/`pcse`), `--bandwidth` (`>=0`), `--pcse-unbalanced` (`casewise`; `casewise`/`pairwise`), `--ar1` (`none`; `none`/`common`/`panel_specific`), `--collapse` (`false`), `--min-lag-endo` (`2`, `>=1`), `--max-lag-endo` (`99`, `>=1`), `--pca-instruments` (`false`), `--pca-max-components` (`0`, `>=0`), `--conf-level` (`0.95`, `(0,1)`) | Produces handle; plot |
| [estimate.regression.panel-iv](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc estimate regression panel-iv` | `--data` (REQ), `--depvar` (REQ), `--endog` (REQ), `--id-col`, `--time-col`, `--exog` (`[]`), `--instruments` (`[]`), `--model` (`fe`; `fe`/`re`/`fd`/`hausman_taylor`), `--cov-type` (`cluster`; `ols`/`cluster`/`twoway`/`driscoll_kraay`), `--time-invariant-exog` (`[]`), `--time-invariant-endog` (`[]`) | Produces handle; plot |
| [estimate.regression.panel-logit](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc estimate regression panel-logit` | `--data` (REQ), `--depvar` (REQ), `--id-col`, `--time-col`, `--indepvars` (`[]`), `--model` (`pooled`; `pooled`/`fe`/`re`/`cre`), `--cov-type` (`cluster`; `ols`/`mle`/`cluster`), `--max-iter` (`2000`, `>=1`), `--tol` (`>0`), `--n-quadrature` (`12`, `>=1`) | Produces handle; plot |
| [estimate.regression.panel-probit](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc estimate regression panel-probit` | `--data` (REQ), `--depvar` (REQ), `--id-col`, `--time-col`, `--indepvars` (`[]`), `--model` (`pooled`; `pooled`/`re`/`cre`), `--cov-type` (`cluster`; `ols`/`mle`/`cluster`), `--max-iter` (`200`, `>=1`), `--tol` (`>0`), `--n-quadrature` (`12`, `>=1`) | Produces handle; plot |

# Examples

```bash
# Twoway fixed effects on :grunfeld with firm-clustered SEs
frdc estimate regression panel-reg --data :grunfeld --depvar invest \
  --indepvars value,capital --model fe --twoway --cov-type cluster --save grunfeld_fe.jld2

# Driscoll-Kraay HAC SEs on :pwt macro panel
frdc estimate regression panel-reg --data :pwt --depvar rgdpe \
  --indepvars emp,cn --model fe --cov-type driscoll_kraay --bandwidth 4 --save pwt_dk.jld2

# Panel conditional-FE logit on NLS Young Women union membership
frdc estimate regression panel-logit --data :nls_wages --depvar union \
  --indepvars exper,tenure,hours,married --model fe --save nls_logit.jld2
```

# See also

* [Staggered Difference-in-Differences, Event-Study LP-DiD, HonestDiD, Bacon, Propensity, and RDD](causal-did-rdd.md) - heterogeneity-robust causal panel designs replacing naive TWFE.
* [Panel Operations](../data/panel-ops.md) - inspecting panel balance, lags, leads, and demeaning transforms.
* [Panel Tests](../teststat/panel-tests.md) - Pesaran CIPS, Pedroni, Kao, and Westerlund panel diagnostics.
* [Binary, Ordered, Multinomial, and Rational-Inattention Choice and Count Models](discrete-count.md) - `regression.marginal-effects` for panel logit/probit handles.
* [PVAR and SVARMA](../multivariate/pvar-svarma.md) - multivariate dynamic panel VAR estimation.

[^src-reg-panel-gmm]: Friedman-cli src/pillars/regression_panel_gmm.jl source
[^src-reg-guards]: Friedman-cli src/pillars/regression_guards.jl source
[^src-model-views]: Friedman-cli src/output/model_views.jl source
[^src-confint-views]: Friedman-cli src/output/confint_views.jl source
[^mem-panel-est]: MacroEconometricModels.jl src/regression/panel/estimation.jl
[^mem-summary-rpt]: MacroEconometricModels.jl src/reporting/summary.jl
[^mem-cointreg-types]: MacroEconometricModels.jl src/timeseries/cointreg/types.jl
[^mem-ardl-types]: MacroEconometricModels.jl src/timeseries/ardl/types.jl
[^doc-recipes]: Friedman-cli canonical agent recipes
[^doc-datasets]: Friedman-cli presets and bundled datasets reference
