---
type: Feature
title: "Panel VAR (FD-GMM and FE-OLS) and Non-Fundamental SVARMA"
description: "Dynamic Panel VAR estimation via Arellano-Bond/Blundell-Bond GMM or fixed-effects OLS, Andrews-Lu MMSC lag selection, and non-Gaussian Blaschke-regime SVARMA(p,q) estimation."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl
tags: [pvar, panel-var, arellano-bond, blundell-bond, svarma, non-fundamental, blaschke, frdc]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:19Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:07Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:07Z", method: "machine-confirmed" }
sources:
  - id: pillar-mve
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl
    title: "Friedman-cli src/pillars/multivariate_estimate.jl"
  - id: pillar-mvf
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl
    title: "Friedman-cli src/pillars/multivariate_factor_select.jl"
  - id: doc-quickref
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/quickref.md
    title: "Friedman-cli Agent Quickref"
  - id: pillar-test-panel
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl
    title: "Friedman-cli src/pillars/teststat_panel_diag.jl"
  - id: mem-pvar-analysis
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/pvar/analysis.jl
    title: "MacroEconometricModels src/multivariate/pvar/analysis.jl"
  - id: mem-pvar-est
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/pvar/estimation.jl
    title: "MacroEconometricModels src/multivariate/pvar/estimation.jl"
  - id: mem-pvar-ar
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/teststat/panel/pvar_ar_test.jl
    title: "MacroEconometricModels src/teststat/panel/pvar_ar_test.jl"
  - id: src-confint-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/confint_views.jl
    title: "Friedman-cli src/output/confint_views.jl"
---

Dynamic Panel VARs model multi-equation dynamics across cross-sectional units while removing unobserved entity fixed effects.[^pillar-mve] Start with `select.pvar-lags` to rank candidate lag orders `1..max_lags` using Andrews-Lu MMSC-BIC, MMSC-AIC, and MMSC-HQIC criteria, then fit `estimate.multivariate.pvar` for short-$T$ panels where within-group demeaning suffers from Nickell bias.[^pillar-mvf][^pillar-mve] It supports first differences (`fd`, default) or forward orthogonal deviations (`fod`, better preserving unbalanced samples), Arellano-Bond Difference GMM or Blundell-Bond System GMM (`--system-instruments`, optional `--no-system-constant`), predetermined (`--predet-vars`) and strictly exogenous (`--exog-vars`) covariates, and `one_step`, `two_step` (default, Windmeijer-corrected SEs), or `m_step` (`--max-iter` default `100`) estimation.[^pillar-mve] When $T$ grows relative to $N$, contain instrument proliferation using `--min-lag-endo` (default omitted/`nothing`: `1` for `fod` per Arellano–Bover 1995 and `2` for `fd` since `MEM v2.2.3` `#1171`), `--max-lag-endo` (`99`), `--collapse`, or `--pca-instruments` (`--pca-max-components`).[^pillar-mve][^mem-pvar-est] For macro panels with large $T$, `estimate.multivariate.pvar-feols` provides a fixed-effects within-OLS benchmark; both estimators accept `--conf-level 0.95` at estimation time, automatically expand calendar-gapped panels onto a calendar `time_id` lattice (inserting `NaN` on interior gaps while preserving surviving group indices in `active_groups`), and pass directly to `irf` (use `--no-orth` for generalized IRFs) and `fevd`.[^pillar-mve][^doc-quickref][^mem-pvar-est] Because `MEM.report(io, ::PVARModel)` takes no `conf_level` keyword, `_report_supports_conf_level` in `src/output/confint_views.jl` returns `false`, so re-reading a saved `PVARModel` handle without `--conf-level` preserves its native `0.68` (`DEFAULT_CI_MACRO`) JSON interval to match `frdc report`.[^src-confint-views] In `MEM v2.2.2`, `PVARModel` `irf` (`0..H-1`) and `fevd` (`1..H`) are unified onto `H` horizons (`H >= 1`, matching `VAR`/`BVAR`/`VECM`/`QVAR`), and `test.arellano-bond-ar` (`--order 1|2`) now accepts GMM-estimated `PVARModel` handles (`fd_gmm` or `system_gmm`, honoring interior calendar gaps and `active_groups` alignment).[^mem-pvar-analysis][^pillar-test-panel][^mem-pvar-ar]

In single-economy time series where agents observe news about future shocks (fiscal foresight, anticipated monetary policy, or technology news), structural moving-average roots can lie inside the unit circle—rendering the structural shocks **non-fundamental** and unrecoverable by any finite-order Gaussian [reduced-form VAR](var.md).[^pillar-mve] `estimate.multivariate.svarma` exploits non-Gaussian independent shock marginals (Gouriéroux-Monfort-Renne) to identify both invertible and non-fundamental `SVARMA(p, q)` representations across Blaschke root configurations.[^pillar-mve] It supports pseudo-ML (`pml`, default), parametric ML (`ml`), and two-step IV-GMM (`gmm`), shock densities `student_t` (default), `mixture_normal`, `skew_normal`, or `pml`, IV lag truncation `--k-iv` (defaults internally to `p + 3`), covariance estimators `auto|hessian|sandwich|opg`, and multi-start optimization (`--n-starts 3`, `--max-iter 500`, `--tol 1e-6`).[^pillar-mve]

Choose `estimate.multivariate.pvar` over `estimate.multivariate.pvar-feols` whenever $T$ is short or endogeneity of lagged dependent variables biases within-OLS; reserve `pvar-feols` for long-$T$ macro panels or quick diagnostic baselines, and always inspect instrument counts alongside `pvar` diagnostics.[^pillar-mve] Choose `estimate.multivariate.svarma` over [economic SVARs](svar-economic.md) when economic foresight or MA persistence is suspected and shocks exhibit non-Gaussianity; for static non-Gaussian VAR identification without MA terms, see [statistical SVAR identification](svar-statistical.md).

# Operations and options

The three PVAR ops accept panel inputs (`--data`, **req**, plus optional `--id-col`, `--time-col`, `--cols`); `estimate.multivariate.svarma` accepts standard time-series inputs (`--data`, **req**, plus `--cols`, `--frequency` default `quarterly`, `--date-col`).[^pillar-mve][^pillar-mvf]

| Operation | CLI invocation | Options (exact `--kebab-case`, type, default, choices/bounds) | Upstream / Handle & Plot |
|---|---|---|---|
| [estimate.multivariate.pvar](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate pvar` | `--data` (`handle`, **req**); `--id-col` (`string`); `--time-col` (`string`); `--cols` (`array_string`); `--lags` (`int`, `1`, `>=1`); `--dependent-vars` (`array_string`); `--predet-vars` (`array_string`, `[]`); `--exog-vars` (`array_string`, `[]`); `--transformation` (`symbol`, `fd`, `fd\|fod`); `--steps` (`symbol`, `two_step`, `one_step\|two_step\|m_step`); `--system-instruments` (`bool`, `false`); `--system-constant` (`bool`, `true`); `--min-lag-endo` (`int`, default `nothing` -> `1` for `fod`, `2` for `fd`, `>=1`); `--max-lag-endo` (`int`, `99`, `>=1`); `--collapse` (`bool`, `false`); `--pca-instruments` (`bool`, `false`); `--pca-max-components` (`int`, `0`, `>=0`); `--max-iter` (`int`, `100`, `>=1`); `--conf-level` (`float`, `0.95`, `(0,1)`) | `estimate_pvar` · produces `PVARModel` handle, `supports_plot=true` |
| [estimate.multivariate.pvar-feols](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate pvar-feols` | `--data` (`handle`, **req**); `--id-col` (`string`); `--time-col` (`string`); `--cols` (`array_string`); `--lags` (`int`, `1`, `>=1`); `--dependent-vars` (`array_string`); `--predet-vars` (`array_string`, `[]`); `--exog-vars` (`array_string`, `[]`); `--conf-level` (`float`, `0.95`, `(0,1)`) | `estimate_pvar_feols` · produces `PVARModel` handle, `supports_plot=true` |
| [select.pvar-lags](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc select pvar-lags` | `--data` (`handle`, **req**); `--id-col` (`string`); `--time-col` (`string`); `--cols` (`array_string`); `--max-lags` (`int`, `4`, `>=1`); `--dependent-vars` (`array_string`) | `select_pvar_lags` · tabular output only (`produces_handle=false`, `supports_plot=false`) |
| [estimate.multivariate.svarma](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate svarma` | `--data` (`handle`, **req**); `--cols` (`array_string`); `--frequency` (`symbol`, `quarterly`, 8 freq choices); `--date-col` (`string`); `--ar-order` (`int`, `1`, `>=0`); `--ma-order` (`int`, `1`, `>=0`); `--method` (`symbol`, `pml`, `pml\|ml\|gmm`); `--distribution` (`symbol`, `student_t`, `student_t\|mixture_normal\|skew_normal\|pml`); `--k-iv` (`int`, default `p+3`); `--cov-type` (`symbol`, `auto`, `auto\|hessian\|sandwich\|opg`); `--max-iter` (`int`, `500`, `>=1`); `--tol` (`float`, `1e-6`, `>0`); `--n-starts` (`int`, `3`, `>=1`); `--shock-names` (`array_string`) | `estimate_svarma` · produces `SVARMAModel` handle, `supports_plot=true` |

# Examples

```bash
# 1. Simulate panel VAR data, select lags via Andrews-Lu MMSC, and estimate collapsed two-step FD-GMM
frdc --seed 42 data simulate --dgp panel_var --n-obs 12 --n-units 15 --burn 5 --save pvar_d.jld2
frdc select pvar-lags --data pvar_d.jld2 --max-lags 3
frdc estimate multivariate pvar --data pvar_d.jld2 --lags 1 --transformation fod \
  --steps two_step --collapse --system-instruments --save pvar_gmm.jld2
frdc test arellano-bond-ar --handle pvar_gmm.jld2 --order 2

# 2. Fixed-effects OLS benchmark + generalized IRF (--no-orth, h=0..7)
frdc estimate multivariate pvar-feols --data pvar_d.jld2 --lags 1 --save pvar_fe.jld2
frdc --horizons 0,1,2,4 irf --handle pvar_fe.jld2 --horizons 8 --no-orth

# 3. Non-Gaussian SVARMA(1,1) on simulated non-Gaussian VAR/SVARMA data
frdc --seed 42 data simulate --dgp ssvarma --n-obs 200 --burn 20 --save sv_d.jld2
frdc --seed 42 estimate multivariate svarma --data sv_d.jld2 --ar-order 1 --ma-order 1 \
  --method pml --distribution student_t --n-starts 3 --save svarma.jld2
```

# See also

* [Reduced-Form VAR, Recursive Quantile VAR, and Lag-Order Selection](var.md) - single-economy OLS VAR baseline.
* [Statistical and Heteroskedastic SVAR Identification](svar-statistical.md) - non-Gaussian ICA, ML, and heteroskedastic VAR identification without MA terms.
* [Panel Regression and Dynamic GMM](../regression/panel.md) - single-equation Arellano-Bond, FE, and RE panel estimators.
* [Panel Balancing and Longitudinal Operators](../data/panel-ops.md) - preparing unbalanced panels before `estimate.multivariate.pvar`.
* [IRFs, FEVD, Historical Decomposition, Forecasting, and Growth-at-Risk](innovation-forecast.md) - `irf` (`--no-orth` GIRF on PVAR) and `fevd` workflows.

[^pillar-mve]: Friedman-cli src/pillars/multivariate_estimate.jl
[^pillar-mvf]: Friedman-cli src/pillars/multivariate_factor_select.jl
[^doc-quickref]: Friedman-cli Agent Quickref
[^pillar-test-panel]: Friedman-cli src/pillars/teststat_panel_diag.jl
[^mem-pvar-analysis]: MacroEconometricModels src/multivariate/pvar/analysis.jl
[^mem-pvar-est]: MacroEconometricModels src/multivariate/pvar/estimation.jl
[^mem-pvar-ar]: MacroEconometricModels src/teststat/panel/pvar_ar_test.jl
[^src-confint-views]: Friedman-cli src/output/confint_views.jl
