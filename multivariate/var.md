---
type: Feature
title: "Reduced-Form VAR, Recursive Quantile VAR, and Lag-Order Selection"
description: "Frequentist reduced-form VAR(p) OLS estimation with 95% default coefficient intervals, recursive multi-quantile VAR tail-risk modeling, and common-sample AIC/BIC/HQIC lag-order selection."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_estimate.jl
tags: [var, qvar, quantile-var, lag-selection, multivariate, ols, frdc]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:44:00Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:07Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
sources:
  - id: pillar-mve
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_estimate.jl
    title: "Friedman-cli src/pillars/multivariate_estimate.jl"
  - id: pillar-mvf
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_factor_select.jl
    title: "Friedman-cli src/pillars/multivariate_factor_select.jl"
  - id: doc-quickref
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/docs/src/quickref.md
    title: "Friedman-cli Agent Quickref"
  - id: doc-recipes
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/docs/src/recipes.md
    title: "Friedman-cli Canonical Agent Recipes"
  - id: mem-var-est
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/5581f91e/src/multivariate/var/estimation.jl
    title: "MacroEconometricModels src/multivariate/var/estimation.jl"
  - id: mem-tables-core
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/5581f91e/src/reporting/tables_core.jl
    title: "MacroEconometricModels src/reporting/tables_core.jl"
  - id: mem-summary
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/5581f91e/src/reporting/summary.jl
    title: "MacroEconometricModels src/reporting/summary.jl"
  - id: mem-data-val
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/5581f91e/src/data/validation.jl
    title: "MacroEconometricModels src/data/validation.jl"
---

Reduced-form Vector Autoregressions (VARs) form the baseline linear workhorse for joint macroeconomic dynamics, feeding directly into structural identification and post-estimation workflows.[^pillar-mve] Begin with `select.lag-order` to score candidate lag lengths `1..max_lags` on a common effective sample via `aic`, `bic` (default), or `hqic`, then estimate the chosen `VAR(p)` with `estimate.multivariate.var`.[^pillar-mvf][^pillar-mve] The OLS estimator retains the maximum-likelihood residual covariance `vm.Sigma` $= U'U / T_{\mathrm{eff}}$ ($1/T_{\mathrm{eff}}$ divisor) for log-likelihood, information criteria, and Cholesky IRFs, while coefficient standard errors, `StatsAPI.vcov(::VARModel)`, `coef_table`, and `report` all use the finite-sample `dof`-adjusted covariance $U'U / (T_{\mathrm{eff}} - k)$ (`dof_r = T_eff - k`, falling back to $T_{\mathrm{eff}}$ when $T_{\mathrm{eff}} \le k$), alongside equation-level `S.E. of eq. (dfk)` ($\sqrt{\mathrm{RSS} / \max(T_{\mathrm{eff}} - k, 1)}$).[^pillar-mve][^mem-var-est][^mem-tables-core][^mem-summary] Consistent with `frdc` frequentist regression conventions, `estimate.multivariate.var` defaults to `95%` confidence intervals (`--conf-level 0.95`, strictly in `(0, 1)`) and checks companion-matrix eigenvalues when `--check-stability` is enabled (true by default).[^pillar-mve][^doc-quickref] Note that `data.dropna --vars` drops rows with non-finite entries in the selected columns while retaining all columns in the container, so pass `--cols` to downstream estimators if other columns still hold `NaN`s.[^mem-data-val]

When tail asymmetries or downside macro risk matter—such as financial-conditions tightening affecting lower GDP-growth quantiles differently from the median—replace or complement the Gaussian mean VAR with `estimate.multivariate.qvar`.[^pillar-mve] It fits a Chavleishvili-Manganelli recursive Quantile `VAR(p)` across `--taus` (default `[0.1, 0.5, 0.9]`), ordered recursively by `--ordering` (1-based column indices, defaulting to the input column order), with Powell asymptotic sandwich (`asymptotic`, default), moving-block bootstrap (`bootstrap`, `--n-boot` default `199`), or `none` standard errors.[^pillar-mve]

Persisted `VARModel` handles from `estimate.multivariate.var` connect directly to [economic SVAR identification](svar-economic.md), [statistical SVAR identification](svar-statistical.md), and [innovation accounting and forecasting](innovation-forecast.md) operations—including `irf`, `fevd`, `hd`, `forecast.run`, `forecast.conditional`, `predict`, and `residuals`—while `QuantileVARModel` handles feed quantile `irf`, `report`, and `plot`.[^doc-quickref][^doc-recipes] On `irf`, remember that VAR horizons are 0-based (`h=0..H-1`), so `--horizons 20` computes `0..19`, and place any slicing global `--horizons` (or `--slice-horizons`) before the op path so it is not shadowed by the trailing op flag.[^doc-quickref][^doc-recipes] If companion roots indicate non-stationary `I(1)` levels, move to [VECM](vecm.md) rather than differencing away long-run equilibrium relations; if parameter counts overwhelm short samples, use shrinkage in [BVAR, TVP-VAR, and MF-VAR](bvar.md).[^doc-quickref]

# Operations and options

All three operations accept `.csv`, `.tsv`, `.json`, `.jld2`, `:example`, or `$node` DAG inputs via `--data` (`accepts_handle=true`), optional `--cols` (`array_string`), `--frequency` (`daily|weekly|monthly|quarterly|semiannual|yearly|mixed|other`, default `quarterly`), and `--date-col` (`string`).[^pillar-mve][^pillar-mvf]

| Operation | CLI invocation | Options (exact `--kebab-case`, type, default, choices/bounds) | Upstream / Handle & Plot |
|---|---|---|---|
| [estimate.multivariate.var](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate var` | `--data` (`handle`, **req**); `--cols` (`array_string`); `--frequency` (`symbol`, `quarterly`, 8 freq choices); `--date-col` (`string`); `--lags` (`int`, `2`, `>=1`); `--check-stability` (`bool`, `true`); `--conf-level` (`float`, `0.95`, `(0,1)`) | `estimate_var` · produces `VARModel` handle (`--save`), `supports_plot=true` |
| [estimate.multivariate.qvar](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate qvar` | `--data` (`handle`, **req**); `--cols` (`array_string`); `--frequency` (`symbol`, `quarterly`, 8 freq choices); `--date-col` (`string`); `--lags` (`int`, `2`, `>=1`); `--taus` (`array_float`, `[0.1,0.5,0.9]`, in `(0,1)`); `--ordering` (`array_int`, default `1..n`); `--cov-type` (`symbol`, `asymptotic`, `asymptotic\|bootstrap\|none`); `--n-boot` (`int`, `199`, `>=1`) | `estimate_qvar` · produces `QuantileVARModel` handle (`--save`), `supports_plot=true` |
| [select.lag-order](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_factor_select.jl) | `frdc select lag-order` | `--data` (`handle`, **req**); `--cols` (`array_string`); `--frequency` (`symbol`, `quarterly`, 8 freq choices); `--date-col` (`string`); `--max-lags` (`int`, `8`, `>=1`); `--criterion` (`symbol`, `bic`, `aic\|bic\|hqic`) | `select_lag_order` · tabular output only (`produces_handle=false`, `supports_plot=false`) |

# Examples

```bash
# 1. Select optimal VAR lag order on Danish money-demand series
frdc select lag-order --data :denmark --cols LRM,LRY,IBO,IDE --max-lags 4 --criterion bic

# 2. Estimate frequentist VAR(2) (95% default coef CIs) and save to a keyed bundle
frdc estimate multivariate var --data :denmark --cols LRM,LRY,IBO,IDE --lags 2 --conf-level 0.95 --save ws.jld2#var2

# 3. Downstream innovation accounting (leading --horizons slices; trailing --horizons computes h=0..19)
frdc --horizons 0,1,4,8,12 irf --handle ws.jld2#var2 --horizons 20 --method cholesky --save ws.jld2#irf
frdc fevd --handle ws.jld2#var2 --horizons 20 --method cholesky
frdc hd --handle ws.jld2#var2 --method cholesky
frdc forecast conditional --handle ws.jld2#var2 --horizons 8 \
  --conditions '[{"variable":"IBO","horizon":1,"value":0.15,"sd":0.02}]'

# 4. Drop NaN rows for ygap,infl,ffr in :mp_shocks (dropna keeps all 8 columns, so pass --cols)
frdc data dropna --handle :mp_shocks --vars ygap,infl,ffr --save mp_clean.jld2
frdc estimate multivariate qvar --data mp_clean.jld2 --cols ygap,infl,ffr --lags 2 --taus 0.1,0.5,0.9 --cov-type asymptotic --save qvar2.jld2
```

# See also

* [Bayesian VAR, Time-Varying Parameter VAR, and Mixed-Frequency VAR](bvar.md) - shrinkage priors, drifting coefficients, and mixed-frequency state-space VARs.
* [Vector Error Correction, Cointegrating Rank Selection, and Structural VECM](vecm.md) - cointegrated reduced-rank modeling when VAR companion eigenvalues hit unity.
* [Economic SVAR Identification: Zero, Long-Run, Sign, Narrative, Proxy, and Max-Share](svar-economic.md) - structural identification on fitted `VARModel` handles.
* [IRFs, FEVD, Historical Decomposition, Forecasting, and Growth-at-Risk](innovation-forecast.md) - downstream `irf`, `fevd`, `hd`, `forecast.run`, and `forecast.conditional` operations.
* [Data Input, Bundled Datasets, Simulation, and Truth Oracles](../data/io.md) - `:example` dataset conventions and synthetic `var` DGP simulation.

[^pillar-mve]: Friedman-cli src/pillars/multivariate_estimate.jl
[^pillar-mvf]: Friedman-cli src/pillars/multivariate_factor_select.jl
[^doc-quickref]: Friedman-cli Agent Quickref
[^doc-recipes]: Friedman-cli Canonical Agent Recipes
[^mem-var-est]: MacroEconometricModels src/multivariate/var/estimation.jl
[^mem-tables-core]: MacroEconometricModels src/reporting/tables_core.jl
[^mem-summary]: MacroEconometricModels src/reporting/summary.jl
[^mem-data-val]: MacroEconometricModels src/data/validation.jl
