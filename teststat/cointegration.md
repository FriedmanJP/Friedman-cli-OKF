---
type: Feature
title: "Engle-Granger, Phillips-Ouliaris, Johansen, Bounds, Gregory-Hansen, and VECM Restriction Tests"
description: "Residual-based Engle-Granger, Phillips-Ouliaris, and Gregory-Hansen cointegration tests, Johansen trace/max-eigenvalue rank tests, PSS ARDL/NARDL bounds tests, cointegrating-regression stability tests, and VECM alpha/beta/weak-exogeneity LR tests."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/teststat_unitroot_coint.jl
tags: [teststat, cointegration, johansen, engle-granger, phillips-ouliaris, gregory-hansen, bounds, ardl, vecm, weak-exogeneity]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:05:00Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:22Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
sources:
  - id: src-teststat-ur
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/teststat_unitroot_coint.jl
    title: "Friedman-cli src/pillars/teststat_unitroot_coint.jl"
  - id: src-teststat-pd
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/teststat_panel_diag.jl
    title: "Friedman-cli src/pillars/teststat_panel_diag.jl"
  - id: src-v220-dates
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/v220_ts_teststat.jl
    title: "Friedman-cli src/pillars/v220_ts_teststat.jl"
  - id: mem-nardl
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/5581f91e/src/timeseries/ardl/nardl.jl
    title: "MacroEconometricModels.jl src/timeseries/ardl/nardl.jl"
  - id: docs-recipes
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/docs/src/recipes.md
    title: "Friedman-cli recipes reference"
---

Cointegration testing in `frdc` spans data-driven single-equation and system rank tests in `src/pillars/teststat_unitroot_coint.jl` together with post-estimation VECM likelihood-ratio restriction tests in `src/pillars/teststat_panel_diag.jl`.[^src-teststat-ur][^src-teststat-pd] Single-equation residual tests evaluate the null of **no cointegration**: `test.engle-granger` (ADF on static OLS residuals) and `test.phillips-ouliaris` (semiparametric HAC $Z_t$ / $Z_\alpha$) both require `--depvar`, whereas `test.gregory-hansen` allows an endogenous level, trend, or full regime shift and treats the first column (after optional `--cols` reordering) as the dependent variable while forwarding calendar labels via `_v220_extract_ts_dates`.[^src-teststat-ur][^src-v220-dates] For multivariate `I(1)` systems, `test.johansen` computes trace and maximum-eigenvalue rank statistics under five deterministic cases using either MacKinnon Gamma response surfaces (`--cv-source mackinnon`, default) or Osterwald-Lenum critical tables (`osterwald_lenum`).[^src-teststat-ur][^docs-recipes]

Model-handle tests pair directly with estimators in [ARDL, NARDL, and MIDAS](../timeseries/ardl-midas.md) and [VECM and Structural VECM](../multivariate/vecm.md). `test.bounds` evaluates Pesaran-Shin-Smith (2001) or Narayan (2005) level-cointegration bounds (`--cv-source pss|narayan`) on an `ARDLModel` or `NARDLModel` handle; in `frdc` v2.1.1 (`MacroEconometricModels` `v2.2.2`), `--case`, `--alpha`, and `--cv-source` are forwarded to `NARDLModel` handles as well as `ARDLModel` (returning cached `m.bounds` when defaults match, otherwise delegating to `test_bounds(m.ardl; ...)`).[^src-teststat-ur][^mem-nardl] On a fitted FMOLS/DOLS/CCR `CointRegModel` handle, `test.hansen-instability` ($L_c$ parameter instability) and `test.park-added` (superfluous polynomial trend addition) invert the polarity to test the null of **cointegration**.[^src-teststat-ur] Once a `VECMModel` is saved, `test.beta-restriction` ($\beta = H\varphi$, $H$ of shape $n \times s$, $s \ge r$, $\text{df} = r(n - s)$) and `test.alpha-restriction` ($\alpha = A\psi$, $A$ of shape $n \times m$, $m \ge r$, $\text{df} = r(n - m)$) accept 2D JSON restriction matrices via `--matrix`, and `test.weak-exogeneity` tests zero adjustment loadings for `--variables` (names or 1-based indices) via Johansen LR statistics.[^src-teststat-pd]

Choose the procedure matching integration order and structural stability: use `test.bounds` when regressors mix `I(0)` and `I(1)` without pre-testing bias, prefer `test.johansen` over `test.engle-granger` whenever more than one cointegrating vector can exist, and apply `test.gregory-hansen` when an unmodeled structural shift could mask a long-run equilibrium.[^src-teststat-ur] All ten cointegration ops in `frdc` v2.1.1 set `produces_handle = true` and `supports_plot = true` (`O, P` or `H, O, P`).[^src-teststat-ur][^src-teststat-pd]

# Operations and options

Pass `--data :<name>` with a leading colon for built-in datasets. Note that `test.engle-granger` and `test.phillips-ouliaris` require `--depvar`, while `test.gregory-hansen` uses column 1 (or the first element of `--cols`).

| CLI invocation | Op ID | Flags, defaults, choices & bounds | Role |
|---|---|---|---|
| `frdc test alpha-restriction` | [test.alpha-restriction](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: `VECMModel`); `--matrix` (json 2D matrix, req) | H, O, P |
| `frdc test beta-restriction` | [test.beta-restriction](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: `VECMModel`); `--matrix` (json 2D matrix, req) | H, O, P |
| `frdc test bounds` | [test.bounds](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/teststat_unitroot_coint.jl) | `--handle` (handle, req: `ARDLModel\|NARDLModel`); `--case` (int, `1..5`, defaults to model case); `--alpha` (float, default `0.05`, `(0, 1)`); `--cv-source` (`pss\|narayan`, default `pss`) | H, O, P |
| `frdc test engle-granger` | [test.engle-granger](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--cols` (array_string); `--depvar` (str, req); `--indepvars` (array_string); `--trend` (`none\|constant\|trend`, default `constant`); `--lags` (str, default `"aic"`: int or `aic\|bic\|hqic`); `--max-lags` (int, `>= 0`) | O, P |
| `frdc test gregory-hansen` | [test.gregory-hansen](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req; col 1 = dependent); `--cols` (array_string; first = dependent); `--trend` (`const\|const_trend\|regime_shift`, default `const`); `--lags` (str, default `"aic"`); `--max-lags` (int, `>= 0`); `--trim` (float, default `0.15`, `[0, 0.5)`). Forwards `dates`. | O, P |
| `frdc test hansen-instability` | [test.hansen-instability](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/teststat_unitroot_coint.jl) | `--handle` (handle, req: `CointRegModel` from FMOLS/DOLS/CCR) | H, O, P |
| `frdc test johansen` | [test.johansen](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--cols` (array_string); `--lags` (int, default `2`, `>= 1`); `--trend` (`none\|constant\|unrestricted_constant\|trend\|unrestricted_trend`, default `constant`); `--alpha` (float, default `0.05`, `(0, 1)`); `--cv-source` (`mackinnon\|osterwald_lenum`, default `mackinnon`) | O, P |
| `frdc test park-added` | [test.park-added](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/teststat_unitroot_coint.jl) | `--handle` (handle, req: `CointRegModel`); `--q-add` (int, default `2`, runtime `>= 1`); `--kernel` (symbol, default `bartlett`); `--bandwidth` (str, default `"auto"`: `auto\|nw` or number) | H, O, P |
| `frdc test phillips-ouliaris` | [test.phillips-ouliaris](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--cols` (array_string); `--depvar` (str, req); `--indepvars` (array_string); `--trend` (`none\|constant\|trend`, default `constant`); `--kernel` (symbol, default `bartlett`); `--bandwidth` (str, default `"auto"`: `auto\|nw` or number) | O, P |
| `frdc test weak-exogeneity` | [test.weak-exogeneity](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: `VECMModel`); `--variables` (array_string, req: names or 1-based indices) | H, O, P |

# Examples

```bash
# Johansen system rank test and residual-based Engle-Granger / Phillips-Ouliaris / Gregory-Hansen
frdc test johansen --data :denmark --cols LRM,LRY,IBO,IDE --lags 2 --cv-source mackinnon
frdc test engle-granger --data :denmark --cols LRM,LRY,IBO,IDE --depvar LRM --indepvars LRY,IBO,IDE --lags aic
frdc test phillips-ouliaris --data :denmark --cols LRM,LRY,IBO,IDE --depvar LRM --bandwidth nw
frdc test gregory-hansen --data :denmark --cols LRM,LRY,IBO,IDE --trend regime_shift --trim 0.15

# ARDL bounds test and FMOLS cointegrating-regression stability checks
frdc estimate timeseries ardl --data :denmark --dep LRM --indep LRY,IBO,IDE --ar-order 1 --lag-order 1 --save ardl.jld2
frdc test bounds --handle ardl.jld2 --alpha 0.05
frdc estimate timeseries cointreg --data :denmark --dep LRM --indep LRY,IBO,IDE --method fmols --save fmols.jld2
frdc test hansen-instability --handle fmols.jld2
frdc test park-added --handle fmols.jld2 --q-add 2 --bandwidth nw

# VECM estimation and weak-exogeneity / beta / alpha likelihood-ratio tests
frdc estimate multivariate vecm --data :denmark --cols LRM,LRY,IBO,IDE --lags 2 --rank 1 --save vecm.jld2
frdc test weak-exogeneity --handle vecm.jld2 --variables LRY
frdc test beta-restriction --handle vecm.jld2 --matrix '[[1,0,0],[-1,0,0],[0,1,0],[0,0,1]]'
frdc test alpha-restriction --handle vecm.jld2 --matrix '[[1,0,0],[0,0,1],[0,0,0],[0,1,0]]'
```

# See also

* [Classical, Break-Robust, Seasonal, Fourier, Long-Memory, and Bubble Unit-Root Tests](unit-root.md) - pre-testing univariate integration orders and VAR stability.
* [First- and Second-Generation Panel Unit-Root, Cointegration, CD, and Hausman/AR Specification Tests](panel-tests.md) - Pedroni, Kao, Westerlund, and Fisher-Johansen panel cointegration tests.
* [VECM and Structural VECM](../multivariate/vecm.md) - Johansen ML and Engle-Granger VECM estimation feeding restriction tests.
* [ARDL, NARDL, and MIDAS](../timeseries/ardl-midas.md) - dynamic single-equation estimators consumed by `test.bounds` and `test.symmetry`.

[^src-teststat-ur]: Friedman-cli src/pillars/teststat_unitroot_coint.jl
[^src-teststat-pd]: Friedman-cli src/pillars/teststat_panel_diag.jl
[^src-v220-dates]: Friedman-cli src/pillars/v220_ts_teststat.jl
[^mem-nardl]: MacroEconometricModels.jl src/timeseries/ardl/nardl.jl
[^docs-recipes]: Friedman-cli recipes reference
