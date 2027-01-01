---
type: Feature
title: "Quantile, Huber/MM Robust, Tobit, Truncated, and Heckman Selection Regression"
description: "Conditional quantile regression via interior-point or IRLS solvers, Huber and Tukey bisquare M/MM robust regression, Type-I censored Tobit, truncated-normal Hausman-Wise regression, and Heckman sample-selection models."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl
tags: [regression, quantile, robust, huber, tobit, truncated, heckman, selection]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:10Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:22Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:45:34Z", method: "machine-confirmed" }
sources:
  - id: src-reg-cross
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl
    title: "Friedman-cli src/pillars/regression_cross.jl source"
  - id: src-reg-guards
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_guards.jl
    title: "Friedman-cli src/pillars/regression_guards.jl source"
  - id: mem-linear-predict
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/regression/linear/predict.jl
    title: "MacroEconometricModels.jl src/regression/linear/predict.jl"
  - id: mem-ldv-tobit
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/regression/ldv/tobit.jl
    title: "MacroEconometricModels.jl src/regression/ldv/tobit.jl"
  - id: doc-datasets
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/presets-and-datasets.md
    title: "Friedman-cli presets and bundled datasets reference"
---

When conditional mean OLS is distorted by outliers, heavy tails, censoring, truncation, or incidental selection, pick the estimator matching the data-generating mechanism.[^src-reg-cross] Use `estimate.regression.qreg` to trace conditional quantiles across one or more `--tau` levels in `(0, 1)` (default `[0.5]`) using interior-point (`ipm`, default) or `irls` solvers with `iid`, `sandwich`, or `bootstrap` (`--n-boot 500`) covariance estimates.[^src-reg-cross] Use `estimate.regression.robust` for high-breakdown location-scale resistance on datasets with leverage anomalies (such as `:stackloss`), choosing `huber` or Tukey `bisquare` `--psi`, single-stage M (`m`) or high-breakdown MM (`mm`, initialized with `--n-resample 500` S-estimator subsamples), and `mad` or `proposal2` scale updates.[^src-reg-cross][^doc-datasets]

For corner-solution and missing-outcome designs, distinguish censoring from truncation and selection.[^src-reg-cross] `estimate.regression.tobit` retains censored boundary observations (`--lower 0` default, optional `--upper`) under `normal`, `logistic`, or `extreme_value` error distributions and produces handles compatible with [marginal effects](discrete-count.md) (`regression.marginal-effects --target unconditional|conditional|probability`). `estimate.regression.truncreg` models Hausman-Wise truncated-normal outcomes where observations outside `[--lower, --upper]` are entirely unobserved. `estimate.regression.heckman` corrects incidental sample selection via separate outcome (`--depvar`, `--outcome-vars`) and binary selection (`--select-var`, `--select-vars`) equations under `two_step` (inverse Mills ratio, default) or joint full-information `mle`.[^src-reg-cross]

All five operations default to `--intercept true`, produce serializable handles, and support headless `plot` rendering.[^src-reg-cross] In `MacroEconometricModels` `v2.2.2`, `RobustRegModel` supports out-of-sample `predict --newdata` (alongside in-sample `m.fitted`), and `TobitModel`, `TruncRegModel`, and `HeckmanModel` store `.cov_type` alongside Stage-1 convergence propagation.[^mem-linear-predict][^mem-ldv-tobit] In `frdc v2.1.2`, `estimate.regression.qreg` wraps estimation in `_rc_guarded_fit` (`src/pillars/regression_guards.jl`) with `:omit` policy, running column-equilibrated SVD conditioning checks (`cond_eq > 1e7` emits a `@warn` routed to `envelope.warnings`) and `warn_omitted_collinear_terms!`; `estimate.regression.robust`, `tobit`, `truncreg`, and `heckman` are not wrapped in `_rc_guarded_fit` (relying on `MacroEconometricModels` internals).[^src-reg-cross][^src-reg-guards] `qreg`, `robust`, `tobit`, and `truncreg` default to `--conf-level 0.95` and accept `--cov-type` options including `mle`, `ols`, `hc0`, `hc1`, or `cluster` (except `qreg` and `robust`, which use quantile- and influence-specific variance estimators).[^src-reg-cross] Note that `estimate.regression.heckman` does not declare a `--conf-level` flag in its `v2.1.2` schema.

# Operations and options

| Operation (`op.id`) | CLI command | Key flags (defaults, choices, bounds) | Handle / Plot |
| :--- | :--- | :--- | :--- |
| [estimate.regression.qreg](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression qreg` | `--data` (REQ), `--depvar` (REQ), `--indepvars`, `--intercept` (`true`), `--tau` (`[0.5]`), `--cov-type` (`iid`; `iid`/`sandwich`/`bootstrap`), `--solver` (`ipm`; `ipm`/`irls`), `--n-boot` (`500`, `>=1`), `--conf-level` (`0.95`, `(0,1)`), `--max-iter` (`>=1`) | Produces handle; plot |
| [estimate.regression.robust](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression robust` | `--data` (REQ), `--depvar` (REQ), `--indepvars`, `--intercept` (`true`), `--psi` (`huber`; `huber`/`bisquare`), `--method` (`m`; `m`/`mm`), `--tuning-k` (`>0`), `--max-iter` (`50`, `>=1`), `--tol` (`>0`), `--scale-update` (`mad`; `mad`/`proposal2`), `--n-resample` (`500`, `>=1`), `--conf-level` (`0.95`, `(0,1)`) | Produces handle; plot |
| [estimate.regression.tobit](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression tobit` | `--data` (REQ), `--depvar` (REQ), `--indepvars`, `--intercept` (`true`), `--lower` (`0`), `--upper`, `--dist` (`normal`; `normal`/`logistic`/`extreme_value`), `--cov-type` (`mle`; `mle`/`ols`/`hc0`/`hc1`/`cluster`), `--clusters`, `--max-iter` (`1000`, `>=1`), `--tol` (`>0`), `--conf-level` (`0.95`, `(0,1)`) | Produces handle; plot |
| [estimate.regression.truncreg](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression truncreg` | `--data` (REQ), `--depvar` (REQ), `--indepvars`, `--intercept` (`true`), `--lower` (`0`), `--upper`, `--cov-type` (`mle`; `mle`/`ols`/`hc0`/`hc1`/`cluster`), `--clusters`, `--max-iter` (`1000`, `>=1`), `--tol` (`>0`), `--conf-level` (`0.95`, `(0,1)`) | Produces handle; plot |
| [estimate.regression.heckman](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression heckman` | `--data` (REQ), `--depvar` (REQ), `--outcome-vars` (REQ), `--select-var` (REQ), `--select-vars` (REQ), `--intercept` (`true`), `--method` (`two_step`; `two_step`/`mle`), `--cov-type` (`mle`; `mle`/`ols`/`hc0`/`hc1`/`cluster`), `--clusters`, `--max-iter` (`1000`, `>=1`), `--tol` (`>0`) | Produces handle; plot |

# Examples

```bash
# Multi-quantile regression on :stackloss with sandwich SEs
frdc estimate regression qreg --data :stackloss --depvar stack.loss \
  --tau 0.25,0.5,0.75 --cov-type sandwich --save qreg_sl.jld2

# MM-estimator with Tukey bisquare loss on outlier-prone :stackloss
frdc estimate regression robust --data :stackloss --depvar stack.loss \
  --method mm --psi bisquare --scale-update mad --save robust_sl.jld2

# Type-I Tobit for left-censored female annual hours worked on :mroz
frdc estimate regression tobit --data :mroz --depvar hours \
  --indepvars nwifeinc,educ,exper,expersq,age,kidslt6,kidsge6 \
  --lower 0 --cov-type mle --save tobit_hours.jld2

# Heckman two-step selection model for female log wages on :mroz
frdc estimate regression heckman --data :mroz --depvar lwage \
  --outcome-vars educ,exper,expersq \
  --select-var inlf --select-vars nwifeinc,educ,exper,expersq,age,kidslt6,kidsge6 \
  --method two_step --save heckman_mroz.jld2
```

# See also

* [OLS/WLS Regression, LASSO, Ridge, Elastic Net, and Variable Selection](linear-penalized.md) - baseline linear and penalized regression.
* [Binary, Ordered, Multinomial, and Rational-Inattention Choice and Count Models](discrete-count.md) - post-estimation `regression.marginal-effects` (supports saved Tobit handles).
* [Kernel Regression, LOWESS, Kernel Density Estimation, VIF, and Influence Diagnostics](nonparametric-diagnostics.md) - outlier detection and nonparametric smoothing.
* [Reporting and Plotting](../infrastructure/reporting-plotting.md) - headless SVG/PNG plots and LaTeX/HTML tables.

[^src-reg-cross]: Friedman-cli src/pillars/regression_cross.jl source
[^src-reg-guards]: Friedman-cli src/pillars/regression_guards.jl source
[^mem-linear-predict]: MacroEconometricModels.jl src/regression/linear/predict.jl
[^mem-ldv-tobit]: MacroEconometricModels.jl src/regression/ldv/tobit.jl
[^doc-datasets]: Friedman-cli presets and bundled datasets reference
