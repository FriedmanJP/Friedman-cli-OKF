---
type: Feature
title: "Kernel Regression, LOWESS, Kernel Density Estimation, VIF, and Influence Diagnostics"
description: "Univariate kernel density estimation (Silverman/Sheather-Jones), Nadaraya-Watson and local-polynomial kernel regression, Cleveland robust LOWESS smoothing, and post-estimation VIF and Belsley-Kuh-Welsch influence diagnostics."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/regression_cross.jl
tags: [regression, nonparametric, kde, kernel-regression, lowess, vif, influence, cooks-d]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:20:00Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:22Z" }
sources:
  - id: src-reg-cross
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/regression_cross.jl
    title: "Friedman-cli src/pillars/regression_cross.jl source"
  - id: src-reg-panel-gmm
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/regression_panel_gmm.jl
    title: "Friedman-cli src/pillars/regression_panel_gmm.jl source"
---

Nonparametric smoothing and density tools relax global linearity and normality assumptions in exploratory and specification-checking workflows.[^src-reg-cross] `estimate.regression.kde` evaluates univariate densities over `--npoints 512` grid points extended by `--cut 3` bandwidths using `gaussian` (default), `epanechnikov`, `triangular`, or `uniform` kernels and `--bw silverman` (default), `sj` (Sheather-Jones), or a positive float; always pass `--col` on multi-column tables to avoid the column-1 fallback warning. `estimate.regression.kernel-reg` fits Nadaraya-Watson (`nw`), local linear (`ll`, default), or degree-`p` local polynomial (`lp`, `--degree 1`) mean regressions with cross-validated (`--bw cv`), rule-of-thumb (`rot`), or explicit positive bandwidths. `estimate.regression.lowess` performs Cleveland's iteratively reweighted local smoothing (`--span 0.6667`, `--iter 3`, optional `--delta` interpolation).[^src-reg-cross]

The two regression diagnostic ops consume fitted `RegModel` handles saved by `estimate.regression.reg` in [linear and penalized regression](linear-penalized.md).[^src-reg-panel-gmm] `regression.vif` returns Variance Inflation Factors as a non-plottable table (`produces_handle=false`, `supports_plot=false`) to flag multicollinearity before switching to ridge or variable selection. `regression.influence` computes Belsley-Kuh-Welsch leverage, studentized residuals, DFFITS, Cook's distance, and DFBETAS, producing a serializable, plottable handle that highlights high-leverage outlier candidates for [Huber/MM robust regression](censored-robust.md).[^src-reg-panel-gmm]

# Operations and options

| Operation (`op.id`) | CLI command | Key flags (defaults, choices, bounds) | Handle / Plot |
| :--- | :--- | :--- | :--- |
| [estimate.regression.kde](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/regression_cross.jl) | `frdc estimate regression kde` | `--data` (REQ), `--col` (default col 1), `--kernel` (`gaussian`; `gaussian`/`epanechnikov`/`triangular`/`uniform`), `--bw` (`silverman`; `silverman`/`sj`/float), `--npoints` (`512`, `>=1`), `--cut` (`3`, `>0`) | Produces handle; plot |
| [estimate.regression.kernel-reg](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/regression_cross.jl) | `frdc estimate regression kernel-reg` | `--data` (REQ), `--depvar` (REQ), `--indepvar` (default col 2), `--method` (`ll`; `nw`/`ll`/`lp`), `--degree` (`1`, `>=0`), `--bw` (`cv`; `cv`/`rot`/float), `--kernel` (`gaussian`; `gaussian`/`epanechnikov`/`triangular`/`uniform`) | Produces handle; plot |
| [estimate.regression.lowess](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/regression_cross.jl) | `frdc estimate regression lowess` | `--data` (REQ), `--depvar` (REQ), `--indepvar` (default col 2), `--span` (`0.6666666666666666`, `(0,1]`), `--iter` (`3`, `>=1`), `--delta` (`>=0`) | Produces handle; plot |
| [regression.vif](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/regression_panel_gmm.jl) | `frdc regression vif` | `--handle` (REQ, `RegModel`) | Table only; no plot |
| [regression.influence](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/regression_panel_gmm.jl) | `frdc regression influence` | `--handle` (REQ, `RegModel`) | Produces handle; plot |

# Examples

```bash
# Sheather-Jones KDE on :stackloss response and local-linear regression vs Air.Flow
frdc estimate regression kde --data :stackloss --col stack.loss --bw sj --save kde_sl.jld2
frdc estimate regression kernel-reg --data :stackloss --depvar stack.loss \
  --indepvar Air.Flow --method ll --bw cv --save kreg_sl.jld2
frdc estimate regression lowess --data :stackloss --depvar stack.loss \
  --indepvar Air.Flow --span 0.6 --iter 3 --save lowess_sl.jld2

# VIF and influence diagnostics on a fitted OLS RegModel
frdc estimate regression reg --data :stackloss --depvar stack.loss --save ols.jld2
frdc regression vif --handle ols.jld2
frdc regression influence --handle ols.jld2 --save infl.jld2
```

# See also

* [OLS/WLS Regression, LASSO, Ridge, Elastic Net, and Variable Selection](linear-penalized.md) - fitting `RegModel` handles and remediating high VIF via ridge/LASSO.
* [Quantile, Huber/MM Robust, Tobit, Truncated, and Heckman Selection Regression](censored-robust.md) - robust M/MM estimators when influence flags outliers.
* [Diagnostics](../teststat/diagnostics.md) - formal heteroskedasticity, autocorrelation, and normality tests.
* [Reporting and Plotting](../infrastructure/reporting-plotting.md) - exporting KDE, LOWESS, and influence SVG plots.

[^src-reg-cross]: Friedman-cli src/pillars/regression_cross.jl source
[^src-reg-panel-gmm]: Friedman-cli src/pillars/regression_panel_gmm.jl source
