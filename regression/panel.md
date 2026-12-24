---
type: Feature
title: "Fixed-Effects, Random-Effects, First-Difference, Panel IV, and Binary Panel Estimators"
description: "Static and dynamic linear panel estimators (FE, RE, FD, Between, CRE, Arellano-Bond, Blundell-Bond, HDFE absorption), panel IV and Hausman-Taylor, and binary panel logit/probit with Mundlak CRE and Gauss-Hermite quadrature."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/regression_panel_gmm.jl
tags: [regression, panel, fixed-effects, hdfe, arellano-bond, blundell-bond, hausman-taylor, driscoll-kraay]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:20:00Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:22Z" }
sources:
  - id: src-reg-panel-gmm
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/regression_panel_gmm.jl
    title: "Friedman-cli src/pillars/regression_panel_gmm.jl source"
  - id: doc-recipes
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/docs/src/recipes.md
    title: "Friedman-cli canonical agent recipes"
  - id: doc-datasets
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/docs/src/reference/presets-and-datasets.md
    title: "Friedman-cli presets and bundled datasets reference"
---

All four panel estimators accept `.csv`, `.tsv`, `.json`, saved `.jld2` `PanelData`, DAG `$node` references, or bundled panel datasets (`:grunfeld`, `:nls_wages`, `:pwt`, `:ddcg`, `:mpdta`); `--id-col` and `--time-col` are inferred automatically when stored in `PanelData` metadata.[^src-reg-panel-gmm][^doc-datasets] `estimate.regression.panel-reg` is the workhorse linear panel engine, covering static within/random/difference/between/Mundlak estimators (`fe`, `re`, `fd`, `between`, `cre`), dynamic GMM (`ab` Arellano-Bond, `bb` Blundell-Bond with `--collapse`, `--min-lag-endo`, `--max-lag-endo`, and `--pca-instruments`), multi-way high-dimensional fixed-effect absorption (`--absorb`, `--drop-singletons`, `--hdfe-tol`, `--hdfe-maxiter`, `--hdfe-accel`), Prais-Winsten `--ar1` FGLS (`none`, `common`, `panel_specific`), and panel covariances (`ols`, `cluster` default, `twoway`, `driscoll_kraay` with `--bandwidth`, and `pcse` with `--pcse-unbalanced`).[^src-reg-panel-gmm]

For endogenous time-varying or time-invariant regressors in panel data, use `estimate.regression.panel-iv` with `--model fe` (default), `re`, `fd`, or `hausman_taylor` (distinguishing `--time-invariant-exog` from `--time-invariant-endog`) and `ols`, `cluster`, `twoway`, or `driscoll_kraay` covariance.[^src-reg-panel-gmm] Binary outcomes use `estimate.regression.panel-logit` (`pooled`, conditional Chamberlain `fe`, `re`, or Mundlak `cre`) or `estimate.regression.panel-probit` (`pooled`, `re`, or `cre` — no unconditional `fe` probit due to the incidental-parameters problem); both integrate random effects with `--n-quadrature` Gauss-Hermite nodes (default `12`) and feed directly into `regression.marginal-effects` in [discrete choice and count models](discrete-count.md).[^src-reg-panel-gmm]

All four panel estimators produce serializable handles and support `plot`, while `estimate.regression.panel-reg` defaults to `--conf-level 0.95`.[^src-reg-panel-gmm][^doc-recipes] Use [panel operations](../data/panel-ops.md) to verify balance, build lags, or drop singletons beforehand, and [panel unit-root and cointegration tests](../teststat/panel-tests.md) when `T` is large enough for non-stationarity concerns.

# Operations and options

| Operation (`op.id`) | CLI command | Key flags (defaults, choices, bounds) | Handle / Plot |
| :--- | :--- | :--- | :--- |
| [estimate.regression.panel-reg](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/regression_panel_gmm.jl) | `frdc estimate regression panel-reg` | `--data` (REQ), `--depvar` (REQ), `--id-col`, `--time-col`, `--indepvars` (`[]`), `--model` (`fe`; `fe`/`re`/`fd`/`between`/`cre`/`ab`/`bb`), `--twoway` (`false`), `--absorb` (`[]`), `--hdfe-tol` (`1e-8`, `>0`), `--hdfe-maxiter` (`1000`, `>=1`), `--hdfe-accel` (`true`), `--collinearity` (`omit`; `omit`/`error`), `--drop-singletons` (`true`), `--cov-type` (`cluster`; `ols`/`cluster`/`twoway`/`driscoll_kraay`/`pcse`), `--bandwidth` (`>=0`), `--pcse-unbalanced` (`casewise`; `casewise`/`pairwise`), `--ar1` (`none`; `none`/`common`/`panel_specific`), `--collapse` (`false`), `--min-lag-endo` (`2`, `>=1`), `--max-lag-endo` (`99`, `>=1`), `--pca-instruments` (`false`), `--pca-max-components` (`0`, `>=0`), `--conf-level` (`0.95`, `(0,1)`) | Produces handle; plot |
| [estimate.regression.panel-iv](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/regression_panel_gmm.jl) | `frdc estimate regression panel-iv` | `--data` (REQ), `--depvar` (REQ), `--endog` (REQ), `--id-col`, `--time-col`, `--exog` (`[]`), `--instruments` (`[]`), `--model` (`fe`; `fe`/`re`/`fd`/`hausman_taylor`), `--cov-type` (`cluster`; `ols`/`cluster`/`twoway`/`driscoll_kraay`), `--time-invariant-exog` (`[]`), `--time-invariant-endog` (`[]`) | Produces handle; plot |
| [estimate.regression.panel-logit](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/regression_panel_gmm.jl) | `frdc estimate regression panel-logit` | `--data` (REQ), `--depvar` (REQ), `--id-col`, `--time-col`, `--indepvars` (`[]`), `--model` (`pooled`; `pooled`/`fe`/`re`/`cre`), `--cov-type` (`cluster`), `--max-iter` (`2000`, `>=1`), `--tol` (`>0`), `--n-quadrature` (`12`, `>=1`) | Produces handle; plot |
| [estimate.regression.panel-probit](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/regression_panel_gmm.jl) | `frdc estimate regression panel-probit` | `--data` (REQ), `--depvar` (REQ), `--id-col`, `--time-col`, `--indepvars` (`[]`), `--model` (`pooled`; `pooled`/`re`/`cre`), `--cov-type` (`cluster`), `--max-iter` (`200`, `>=1`), `--tol` (`>0`), `--n-quadrature` (`12`, `>=1`) | Produces handle; plot |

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
[^doc-recipes]: Friedman-cli canonical agent recipes
[^doc-datasets]: Friedman-cli presets and bundled datasets reference
