---
type: Feature
title: "Jorda Local Projections: Standard, IV, Smooth, State-Dependent, Propensity, and Structural LP"
description: "Horizon-by-horizon Jordà Local Projection estimators covering OLS, instrumental variables, B-spline smoothing, smooth-transition regimes, IPW/AIPW propensity weighting, GMM, and VAR-identified structural LP."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl
tags: [local-projections, lp, lp-iv, smooth-lp, state-lp, aipw, hac, multivariate]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:19Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:07Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:07Z", method: "machine-confirmed" }
sources:
  - id: src-mv-estimate
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl
    title: "Friedman-cli multivariate estimation pillar"
  - id: src-report-norm
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/report_normalize.jl
    title: "Friedman-cli report horizon normalization"
  - id: doc-agent-contract
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/agent-contract.md
    title: "Friedman-cli agent contract"
  - id: doc-recipes
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/recipes.md
    title: "Friedman-cli canonical agent recipes"
  - id: mem-lp-core
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/lp/core.jl
    title: "MacroEconometricModels src/multivariate/lp/core.jl"
  - id: mem-dgp-var
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/data/dgp/dgp_var.jl
    title: "MacroEconometricModels src/data/dgp/dgp_var.jl"
  - id: src-container-hints
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/io/container_hints.jl
    title: "Friedman-cli src/io/container_hints.jl"
  - id: src-post-est
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/post_estimation.jl
    title: "Friedman-cli src/pillars/post_estimation.jl"
  - id: src-error-policy
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/error_policy.jl
    title: "Friedman-cli src/output/error_policy.jl"
  - id: mem-lp-fevd
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/lp/fevd.jl
    title: "MacroEconometricModels src/multivariate/lp/fevd.jl"
  - id: mem-lp-state
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/lp/state.jl
    title: "MacroEconometricModels src/multivariate/lp/state.jl"
---

Jordà Local Projections estimate dynamic impulse responses directly by regressing future outcomes at each horizon on the current shock and lagged controls, avoiding the dynamic misspecification compounding inherent in iterated [reduced-form VAR](var.md) forecasts.[^src-mv-estimate] All 10 `estimate.multivariate.*lp*` operations accept a time-series input via `--data` (CSV, TSV, JSON, JLD2, `:example`, or `$node`), optional `--cols`/`--frequency`/`--date-col` overrides, `--horizons` (`H`, default `12`), `--lags` (default `4`), and HAC standard-error choices `newey_west`, `white`, or `driscoll_kraay` (except `lp-gmm`, which uses `--hac` and `--weighting`).[^src-mv-estimate]

Select the estimator matching the identification design and bias-variance trade-off:

- **Single observed shock**: Use `estimate.multivariate.lp` for standard OLS projections (supporting optional `--control-vars` restriction), `estimate.multivariate.smooth-lp` for Barnichon-Brownlees B-spline smoothing (`--degree`, `--n-knots`, `--lambda`) that reduces horizon-to-horizon variance in short samples, or `estimate.multivariate.lp-gmm` for single-response GMM estimation (`--response-var`, `--weighting`).[^src-mv-estimate]
- **Endogenous shock with external instruments**: Use `estimate.multivariate.lp-iv` with `--instruments` (and optional `--instrument-cols`) to estimate 2SLS horizon-by-horizon projections.[^src-mv-estimate]
- **Regime-dependent or binary-treatment dynamics**: Use `estimate.multivariate.state-lp` for logistic smooth-transition responses across an internal `--state-col` or external `--state-data` series (`--gamma` and `--threshold` accept `"estimate"` or numeric floats); for binary `--treatment` indicators with `--covariates`, use inverse-propensity weighting (`estimate.multivariate.propensity-lp`) or doubly-robust AIPW (`estimate.multivariate.doubly-robust-lp`, both with `--ps-method logit|probit` and `--trimming [0.01,0.99]`). Both propensity estimators strictly validate `--treatment` for finite binary `{0, 1}` values (or booleans), raising `data/validation` (exit `3`, `retryable = false`, `fixable_by_args = true`) on non-binary, `NaN`, or `Inf` entries, and require `--trimming [low, high]` to satisfy `0.0 <= low < high <= 1.0`.[^src-mv-estimate][^src-container-hints][^src-error-policy]
- **Multiple or structurally identified shocks**: Use `estimate.multivariate.structural-lp` when shocks come from an auxiliary VAR identified via `--method` (default `cholesky`, closed 31-value enum `_MVE_ID_METHODS`, with `--ci-method analytical|bootstrap|none`), `estimate.multivariate.lp-cholesky` for all recursive Cholesky shocks, or `estimate.multivariate.lp-multi` for a subset of observed `--shocks`.[^src-mv-estimate]

In `MEM v2.2.3`, `estimate_transition_params` (`:grid_search`) scales the log-spaced `gamma` grid inversely with `std(state_var)` (`[max(g_lo, 0.1/s_z), min(g_hi, 10.0/s_z)]` when `s_z > eps(T)`), `_r2_residual_variance` (`fevd --method lp_b` / `r2`) divides residual sums of squares by `max(T_lp - n_regressors, 1)` (`n_regressors = h + 2`) while `_simulate_from_var` rescales `Σ` by `T_eff / (T_eff - k_var)`, and `_structural_lp_bootstrap` centers and applies Stine (1987) DoF rescaling (`k = 1 + n * p`) to auxiliary VAR residuals.[^mem-lp-state][^mem-lp-fevd][^mem-lp-core]

Two contract conventions prevent off-by-one and interval-width mismatches across Local Projections. First, **0-based `h=0..H` horizon normalization**: with `PVARModel` `irf` and `data.truth --truth var_irf` now unified onto `0..H-1` (`H` rows, `H >= 1`; `fevd` and `var_fevd` span `1..H`, `H` rows), **only Local Projections (`LPModel`, `StructuralLP`)** use `0..H` (`H + 1` rows); `VAR`, `SVAR`, `BVAR`, `MF-VAR`, `FAVAR`, `VECM`, and `PVAR` all use `0..H-1` (`H` rows). `frdc` normalizes text, LaTeX, and HTML reports on zero-based IRF and LP objects so printed headers align with the 0-based JSON `horizon` column (`h=0`, `h=1`, ...; remember that trailing `--horizons` binds to the estimation horizon, whereas leading `--horizons` or `--slice-horizons` filters emitted rows).[^src-post-est][^src-report-norm][^doc-agent-contract][^mem-dgp-var][^mem-lp-core] Second, **`95%` default coefficient confidence intervals on `lp` and `structural-lp`**: `estimate.multivariate.lp` and `estimate.multivariate.structural-lp` expose `--conf-level` defaulting to `0.95` (matching frequentist regression/VAR/LP coefficient-table defaults; the other five handle-producing LP ops omit `--conf-level` at estimation time, and upstream `irf(...)` defaults to `0.68` unless overridden via `frdc irf --conf-level ...`).[^src-mv-estimate][^doc-agent-contract][^mem-lp-core] Note that `lp-cholesky`, `lp-gmm`, and `lp-multi` return tabular output without persisting a model handle (`produces_handle=false`, `supports_plot=false`), and datasets containing sample-boundary missing values such as `:mp_shocks` should be cleaned via `data.dropna` before estimation.[^src-mv-estimate][^doc-recipes]

# Operations and options

All 10 operations accept data inputs (`accepts_handle=true`). Seven produce persistable handles and support plotting (`produces_handle=true`, `supports_plot=true`); `lp-cholesky`, `lp-gmm`, and `lp-multi` emit tables only (`produces_handle=false`, `supports_plot=false`). Required flags are marked with `*`.

| Operation | CLI command | Key `--kebab-case` flags (type, default, choices/bounds) | Role (H-/H+/P) |
|---|---|---|---|
| [estimate.multivariate.doubly-robust-lp](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate doubly-robust-lp` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`, `daily\|weekly\|monthly\|quarterly\|semiannual\|yearly\|mixed\|other`); `--date-col` (string); `--treatment`* (handle); `--treatment-col` (string); `--covariates`* (handle); `--covariate-cols` (array_string); `--horizons` (int, `12`, `>=1`); `--ps-method` (symbol, `logit`, `logit\|probit`); `--trimming` (array_float, `[0.01, 0.99]`); `--lags` (int, `4`, `>=1`); `--response-vars` (array_string); `--cov-type` (symbol, `newey_west`, `newey_west\|white\|driscoll_kraay`); `--bandwidth` (int, `0`, `>=0`) | Accepts data, produces handle, plottable |
| [estimate.multivariate.lp](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate lp` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`, `daily\|weekly\|monthly\|quarterly\|semiannual\|yearly\|mixed\|other`); `--date-col` (string); `--shock` (string, `'1'`); `--horizons` (int, `12`, `>=1`); `--conf-level` (float, `0.95`, `>0`, `<1`); `--control-vars` (array_string); `--lags` (int, `4`, `>=1`); `--response-vars` (array_string); `--cov-type` (symbol, `newey_west`, `newey_west\|white\|driscoll_kraay`); `--bandwidth` (int, `0`, `>=0`) | Accepts data, produces handle, plottable |
| [estimate.multivariate.lp-cholesky](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate lp-cholesky` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`, `daily\|weekly\|monthly\|quarterly\|semiannual\|yearly\|mixed\|other`); `--date-col` (string); `--horizons` (int, `12`, `>=1`); `--lags` (int, `4`, `>=1`); `--cov-type` (symbol, `newey_west`, `newey_west\|white\|driscoll_kraay`) | Accepts data, tabular only (no handle/plot) |
| [estimate.multivariate.lp-gmm](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate lp-gmm` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`, `daily\|weekly\|monthly\|quarterly\|semiannual\|yearly\|mixed\|other`); `--date-col` (string); `--shock` (string, `'1'`); `--response-var` (string); `--horizons` (int, `12`, `>=1`); `--lags` (int, `4`, `>=1`); `--weighting` (symbol, `two_step`, `identity\|optimal\|two_step\|iterated`); `--hac` (bool, `true`); `--bandwidth` (int, `0`, `>=0`) | Accepts data, tabular only (no handle/plot) |
| [estimate.multivariate.lp-iv](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate lp-iv` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`, `daily\|weekly\|monthly\|quarterly\|semiannual\|yearly\|mixed\|other`); `--date-col` (string); `--instruments`* (handle); `--instrument-cols` (array_string); `--shock` (string, `'1'`); `--horizons` (int, `12`, `>=1`); `--lags` (int, `4`, `>=1`); `--response-vars` (array_string); `--cov-type` (symbol, `newey_west`, `newey_west\|white\|driscoll_kraay`); `--bandwidth` (int, `0`, `>=0`) | Accepts data, produces handle, plottable |
| [estimate.multivariate.lp-multi](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate lp-multi` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`, `daily\|weekly\|monthly\|quarterly\|semiannual\|yearly\|mixed\|other`); `--date-col` (string); `--shocks` (array_string); `--horizons` (int, `12`, `>=1`); `--lags` (int, `4`, `>=1`); `--cov-type` (symbol, `newey_west`, `newey_west\|white\|driscoll_kraay`); `--bandwidth` (int, `0`, `>=0`) | Accepts data, tabular only (no handle/plot) |
| [estimate.multivariate.propensity-lp](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate propensity-lp` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`, `daily\|weekly\|monthly\|quarterly\|semiannual\|yearly\|mixed\|other`); `--date-col` (string); `--treatment`* (handle); `--treatment-col` (string); `--covariates`* (handle); `--covariate-cols` (array_string); `--horizons` (int, `12`, `>=1`); `--ps-method` (symbol, `logit`, `logit\|probit`); `--trimming` (array_float, `[0.01, 0.99]`); `--lags` (int, `4`, `>=1`); `--response-vars` (array_string); `--cov-type` (symbol, `newey_west`, `newey_west\|white\|driscoll_kraay`); `--bandwidth` (int, `0`, `>=0`) | Accepts data, produces handle, plottable |
| [estimate.multivariate.smooth-lp](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate smooth-lp` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`, `daily\|weekly\|monthly\|quarterly\|semiannual\|yearly\|mixed\|other`); `--date-col` (string); `--shock` (string, `'1'`); `--horizons` (int, `12`, `>=1`); `--degree` (int, `3`, `>=0`); `--n-knots` (int, `4`, `>=1`); `--lambda` (float, `0`, `>=0`); `--lags` (int, `4`, `>=1`); `--response-vars` (array_string); `--cov-type` (symbol, `newey_west`, `newey_west\|white\|driscoll_kraay`); `--bandwidth` (int, `0`, `>=0`) | Accepts data, produces handle, plottable |
| [estimate.multivariate.state-lp](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate state-lp` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`, `daily\|weekly\|monthly\|quarterly\|semiannual\|yearly\|mixed\|other`); `--date-col` (string); `--state-data` (handle); `--state-col` (string); `--shock` (string, `'1'`); `--horizons` (int, `12`, `>=1`); `--gamma` (string, `'estimate'`); `--threshold` (string, `'estimate'`); `--lags` (int, `4`, `>=1`); `--response-vars` (array_string); `--cov-type` (symbol, `newey_west`, `newey_west\|white\|driscoll_kraay`); `--bandwidth` (int, `0`, `>=0`) | Accepts data, produces handle, plottable |
| [estimate.multivariate.structural-lp](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate structural-lp` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`, `daily\|weekly\|monthly\|quarterly\|semiannual\|yearly\|mixed\|other`); `--date-col` (string); `--horizons` (int, `12`, `>=1`); `--method` (symbol, `cholesky`, 31 choices in `_MVE_ID_METHODS`); `--lags` (int, `4`, `>=1`); `--var-lags` (int, `>=1`); `--cov-type` (symbol, `newey_west`, `newey_west\|white\|driscoll_kraay`); `--conf-level` (float, `0.95`, `>0`, `<1`); `--ci-method` (symbol, `analytical`, `analytical\|bootstrap\|none`); `--n-boot` (int, `200`, `>=1`); `--max-draws` (int, `1000`, `>=1`); `--shock-names` (array_string) | Accepts data, produces handle, plottable |

# Examples

```bash
# Drop boundary NaNs in :mp_shocks before estimating standard and smooth LP (95% default CI)
frdc data dropna --handle :mp_shocks --vars ygap,infl,ffr,rr --save mp_clean.jld2
frdc estimate multivariate lp --data mp_clean.jld2 --cols ygap,infl,ffr,rr --shock rr --horizons 12 --conf-level 0.95 --save lp.jld2 --save-plot lp.svg
frdc estimate multivariate smooth-lp --data mp_clean.jld2 --cols ygap,infl,ffr,rr --shock rr --horizons 12 --degree 3 --n-knots 4 --lambda 1.0 --save slp.jld2

# Structural LP with bootstrap bands and LP-GMM for a single response variable
frdc estimate multivariate structural-lp --data :denmark --cols LRM,LRY,IBO,IDE --horizons 12 --method cholesky --var-lags 2 --ci-method bootstrap --n-boot 200 --save str_lp.jld2
frdc estimate multivariate lp-gmm --data mp_clean.jld2 --cols ygap,infl,ffr,rr --shock rr --response-var ygap --horizons 8 --weighting two_step

# State-dependent LP using an internal state column
frdc estimate multivariate state-lp --data mp_clean.jld2 --cols ygap,infl,ffr,rr --state-col ygap --shock rr --horizons 12 --gamma estimate --threshold estimate --save state_lp.jld2

# Slice printed LP IRF rows at horizons 0, 4, 8 without shadowing estimation --horizons
frdc --slice-horizons 0,4,8 irf --handle str_lp.jld2 --horizons 12
```

# See also

* [Reduced-Form VAR Estimation](var.md) - iterated linear baseline often contrasted against direct Local Projections.
* [Economic SVAR Identification](svar-economic.md) - VAR-based zero, sign, narrative, and proxy shock identification.
* [Impulse Responses, FEVD, and Forecasting](innovation-forecast.md) - extract `irf`, `forecast.run`, and `residuals` from LP handles while avoiding `--horizons` shadowing.
* [Policy Counterfactuals](../structural/policy-counterfactuals.md) - McKay-Wolf policy causal effects using LP or SVAR impulse responses.
* [IV, GMM, and Systems](../regression/iv-gmm-systems.md) - single-equation 2SLS/GMM estimation underlying LP-IV and LP-GMM.

[^src-mv-estimate]: Friedman-cli multivariate estimation pillar
[^src-report-norm]: Friedman-cli report horizon normalization
[^doc-agent-contract]: Friedman-cli agent contract
[^doc-recipes]: Friedman-cli canonical agent recipes
[^mem-lp-core]: MacroEconometricModels src/multivariate/lp/core.jl
[^mem-dgp-var]: MacroEconometricModels src/data/dgp/dgp_var.jl
[^src-container-hints]: Friedman-cli src/io/container_hints.jl
[^src-post-est]: Friedman-cli src/pillars/post_estimation.jl
[^src-error-policy]: Friedman-cli src/output/error_policy.jl
[^mem-lp-fevd]: MacroEconometricModels src/multivariate/lp/fevd.jl
[^mem-lp-state]: MacroEconometricModels src/multivariate/lp/state.jl
