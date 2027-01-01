---
type: Feature
title: "Binary, Ordered, Multinomial, and Rational-Inattention Choice and Count Models"
description: "Maximum-likelihood binary logit/probit, ordered logit/probit, multinomial logit, Matejka-McKay rational-inattention discrete choice, Poisson and Negative-Binomial-2 count models, and delta-method marginal effects, odds ratios, and IRRs."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl
tags: [regression, logit, probit, ologit, oprobit, mlogit, ri-logit, poisson, negbin, marginal-effects]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:10Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:22Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:45:34Z", method: "machine-confirmed" }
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
  - id: src-post-est-helpers
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation_helpers.jl
    title: "Friedman-cli src/pillars/post_estimation_helpers.jl source"
  - id: mem-ri-discrete
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/regression/ldv/ri_discrete.jl
    title: "MacroEconometricModels.jl src/regression/ldv/ri_discrete.jl"
  - id: doc-datasets
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/presets-and-datasets.md
    title: "Friedman-cli presets and bundled datasets reference"
---

Discrete-choice and count estimators follow two distinct parameter conventions across `frdc v2.1.0`.[^src-reg-cross][^src-reg-panel-gmm] Standard tabular cross-section estimators (`logit`, `probit`, `ologit`, `oprobit`, `mlogit`, `poisson`, `negbin`) take `--data` and `--depvar` and default to `--conf-level 0.95`; binary `logit`/`probit` and unordered `mlogit` prepend an intercept (`--intercept true`), whereas cumulative-link `ologit` and `oprobit` set `--intercept false` because category cut-points absorb location shifts.[^src-reg-cross] Note the subtle covariance defaults: `logit`, `probit`, `ologit`, `oprobit`, and `mlogit` default to `ols` (inverse information matrix), `poisson` defaults to sandwich `hc0` (robust to overdispersion), and `negbin` (Negative-Binomial-2) defaults to `mle`. Both `poisson` and `negbin` support `--offset` or `--exposure` columns/vectors.[^src-reg-cross]

By contrast, `estimate.regression.ri-logit` estimates the Matejka-McKay rationally inattentive discrete-choice logit from nested tensor JSON rather than a flat `--data` table: supply `--choices` (`1..J`, required), either 4D `--menu-attributes` (`J x S x K x M`) or 3D `--base-payoff` (`J x S x M`), optional `--env-id`, `--state-id`, `--priors` (typed `:json`, accepting an `S x M` matrix or the JSON-quoted string `"\"empirical\""` inside `--params`; bare `"empirical"` fails `JSON3.read` with `usage/invalid-type`), scale `--normalize` (`none`, `omega_one`, `first_coef`), and `hessian`, `sandwich`, or `robust` `--cov-type`.[^src-reg-cross]

In `frdc v2.1.2`, the five discrete-choice MLE handlers (`logit`, `probit`, `ologit`, `oprobit`, `mlogit`) run through `_rc_guarded_fit` (`:omit` policy), emitting `envelope.warnings` for equilibrated `cond(X) > 1e7` and omitted collinear terms, while `poisson`, `negbin`, and `ri-logit` call `MacroEconometricModels` directly.[^src-reg-cross][^src-reg-guards] Under `MacroEconometricModels v2.2.3`, `estimate_ri_logit` adds diversified multi-start initialization (`_ri_diversified_starts`), Nelder-Mead escape and L-BFGS polishing when implicit-diff gradients are singular or exploded, and degeneracy rejection of saturated overflow plateaus (floored observations with zero or wall-bound gradients).[^mem-ri-discrete] Post-estimation `residuals --kind` is fail-closed per handle type: `OrderedLogitModel`, `OrderedProbitModel`, and `MultinomialLogitModel` accept `response|pearson|deviance`, whereas `RILogitModel` accepts `response` only (and `predict --kind` accepts `auto|conditional|unconditional` strictly on `RILogitModel`); unknown values throw `usage/invalid-choice` (exit `2`) and incompatible handle kinds throw `spec/unsupported-model` (exit `4`).[^src-post-est-helpers]

Post-estimation interpretation ops accept saved model handles and follow the **micro `90%` CI default** (`--conf-level 0.9`).[^src-reg-panel-gmm] `regression.marginal-effects` computes `ame` (average marginal effect, default), `mem` (at means), or `mer` (at `--at` JSON map) across discrete-choice, count, Tobit (`--target unconditional|conditional|probability`), and panel binary LDV handles (`--n-quadrature 12`); `regression.odds-ratio` targets `LogitModel`, and `regression.irr` targets `PoissonModel` or `NegBinModel`.[^src-reg-panel-gmm] All eight estimation ops plus `regression.marginal-effects` support `plot`, while `odds-ratio` and `irr` are tabular non-plottable handles. `:mroz` provides the classic binary `inlf` benchmark.[^doc-datasets]

# Operations and options

| Operation (`op.id`) | CLI command | Key flags (defaults, choices, bounds) | Handle / Plot |
| :--- | :--- | :--- | :--- |
| [estimate.regression.logit](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression logit` | `--data` (REQ), `--depvar` (REQ), `--indepvars`, `--intercept` (`true`), `--cov-type` (`ols`; `ols`/`hc0`/`hc1`/`hc2`/`hc3`/`cluster`), `--clusters`, `--max-iter` (`100`, `>=1`), `--tol` (`>0`), `--conf-level` (`0.95`, `(0,1)`) | Produces `LogitModel`; plot |
| [estimate.regression.probit](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression probit` | `--data` (REQ), `--depvar` (REQ), `--indepvars`, `--intercept` (`true`), `--cov-type` (`ols`; `ols`/`hc0`/`hc1`/`hc2`/`hc3`/`cluster`), `--clusters`, `--max-iter` (`100`, `>=1`), `--tol` (`>0`), `--conf-level` (`0.95`, `(0,1)`), `--info-type` (`eim`; `eim`/`oim`) | Produces handle; plot |
| [estimate.regression.ologit](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression ologit` | `--data` (REQ), `--depvar` (REQ), `--indepvars`, `--intercept` (`false`), `--cov-type` (`ols`; `ols`/`hc0`/`hc1`/`cluster`), `--clusters`, `--max-iter` (`200`, `>=1`), `--tol` (`>0`), `--conf-level` (`0.95`, `(0,1)`) | Produces handle; plot |
| [estimate.regression.oprobit](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression oprobit` | `--data` (REQ), `--depvar` (REQ), `--indepvars`, `--intercept` (`false`), `--cov-type` (`ols`; `ols`/`hc0`/`hc1`/`cluster`), `--clusters`, `--max-iter` (`200`, `>=1`), `--tol` (`>0`), `--conf-level` (`0.95`, `(0,1)`) | Produces handle; plot |
| [estimate.regression.mlogit](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression mlogit` | `--data` (REQ), `--depvar` (REQ), `--indepvars`, `--intercept` (`true`), `--cov-type` (`ols`; `ols`/`hc0`/`hc1`/`cluster`), `--clusters`, `--max-iter` (`200`, `>=1`), `--tol` (`>0`), `--conf-level` (`0.95`, `(0,1)`) | Produces handle; plot |
| [estimate.regression.ri-logit](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression ri-logit` | `--choices` (REQ, `array_int`), `--menu-attributes` (4D JSON), `--base-payoff` (3D JSON), `--env-id`, `--state-id`, `--priors` (`:json`: `S x M` matrix or `"\"empirical\""`), `--normalize` (`none`/`omega_one`/`first_coef`), `--cov-type` (`hessian`; `hessian`/`sandwich`/`robust`), `--varnames`, `--tol` (`1e-10`, `>0`), `--max-iter` (`400`, `>=1`) | Produces handle; plot |
| [estimate.regression.poisson](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression poisson` | `--data` (REQ), `--depvar` (REQ), `--indepvars`, `--intercept` (`true`), `--offset`, `--exposure`, `--cov-type` (`hc0`; `mle`/`ols`/`hc0`/`hc1`/`hc2`/`hc3`/`cluster`), `--clusters`, `--max-iter` (`100`, `>=1`), `--tol` (`>0`), `--conf-level` (`0.95`, `(0,1)`) | Produces `PoissonModel`; plot |
| [estimate.regression.negbin](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression negbin` | `--data` (REQ), `--depvar` (REQ), `--indepvars`, `--intercept` (`true`), `--offset`, `--exposure`, `--cov-type` (`mle`; `mle`/`ols`/`hc0`/`hc1`/`cluster`), `--clusters`, `--max-iter` (`1000`, `>=1`), `--tol` (`>0`), `--conf-level` (`0.95`, `(0,1)`) | Produces `NegBinModel`; plot |
| [regression.marginal-effects](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc regression marginal-effects` | `--handle` (REQ), `--type` (`ame`; `ame`/`mem`/`mer`), `--target` (`unconditional`; `unconditional`/`conditional`/`probability`), `--at` (JSON map), `--conf-level` (`0.9`, `(0,1)`), `--n-quadrature` (`12`, `>=1`) | Produces handle; plot |
| [regression.odds-ratio](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc regression odds-ratio` | `--handle` (REQ, `LogitModel`), `--conf-level` (`0.9`, `(0,1)`) | Produces handle; no plot |
| [regression.irr](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc regression irr` | `--handle` (REQ, `PoissonModel`/`NegBinModel`), `--conf-level` (`0.9`, `(0,1)`) | Produces handle; no plot |

# Examples

```bash
# Binary logit on :mroz labor-force participation, followed by AME & odds ratios (90% CI default)
frdc estimate regression logit --data :mroz --depvar inlf \
  --indepvars nwifeinc,educ,exper,expersq,age,kidslt6,kidsge6 \
  --cov-type hc1 --save logit_mroz.jld2
frdc regression marginal-effects --handle logit_mroz.jld2 --type ame
frdc regression odds-ratio --handle logit_mroz.jld2

# Count regression on :mroz young-children counts and incidence rate ratios
frdc estimate regression poisson --data :mroz --depvar kidslt6 \
  --indepvars age,educ,nwifeinc --cov-type hc0 --save pois_mroz.jld2
frdc regression irr --handle pois_mroz.jld2

# Matejka-McKay RI-Logit from inline base payoffs (J=2, S=2, M=1); priors is :json so quote empirical
frdc estimate regression ri-logit \
  --params '{"choices":[1,2,1,2,1,2],"state_id":[1,2,1,2,1,2],"base_payoff":[[[1.0],[0.0]],[[0.0],[1.0]]],"priors":"\"empirical\""}'
```

# See also

* [Quantile, Huber/MM Robust, Tobit, Truncated, and Heckman Selection Regression](censored-robust.md) - Tobit handles accepted by `regression.marginal-effects`.
* [Fixed-Effects, Random-Effects, First-Difference, Panel IV, and Binary Panel Estimators](panel.md) - panel binary logit and probit with Gauss-Hermite quadrature.
* [Specification and IV Tests](../teststat/specification-iv.md) - `test.brant` parallel-regression and `test.hausman-iia` tests.
* [Diagnostics](../teststat/diagnostics.md) - `test.dispersion` count overdispersion and residual specification checks.
* [OLS/WLS Regression, LASSO, Ridge, Elastic Net, and Variable Selection](linear-penalized.md) - linear probability baselines.

[^src-reg-cross]: Friedman-cli src/pillars/regression_cross.jl source
[^src-reg-panel-gmm]: Friedman-cli src/pillars/regression_panel_gmm.jl source
[^src-reg-guards]: Friedman-cli src/pillars/regression_guards.jl source
[^src-post-est-helpers]: Friedman-cli src/pillars/post_estimation_helpers.jl source
[^mem-ri-discrete]: MacroEconometricModels.jl src/regression/ldv/ri_discrete.jl
[^doc-datasets]: Friedman-cli presets and bundled datasets reference
