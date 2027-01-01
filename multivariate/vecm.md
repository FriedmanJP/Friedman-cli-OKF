---
type: Feature
title: "Vector Error Correction, Cointegrating Rank Selection, and Structural VECM"
description: "Johansen reduced-rank and Engle-Granger VECM estimation, sequential trace/max-eigenvalue rank selection, and permanent-transitory Structural VEC (KPSW/Gonzalo-Ng) identification."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl
tags: [vecm, svec, cointegration, johansen, engle-granger, kpsw, multivariate, frdc]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:19Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:07Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:07Z", method: "machine-confirmed" }
sources:
  - id: pillar-mve
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl
    title: "Friedman-cli src/pillars/multivariate_estimate.jl"
  - id: pillar-mvf
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl
    title: "Friedman-cli src/pillars/multivariate_factor_select.jl"
  - id: pillar-mvi
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl
    title: "Friedman-cli src/pillars/multivariate_identify.jl"
  - id: doc-recipes
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/recipes.md
    title: "Friedman-cli Canonical Agent Recipes"
  - id: src-model-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/model_views.jl
    title: "Friedman-cli src/output/model_views.jl"
  - id: mem-vecm-est
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/vecm/estimation.jl
    title: "MacroEconometricModels src/multivariate/vecm/estimation.jl"
  - id: mem-vecm-granger
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/vecm/granger.jl
    title: "MacroEconometricModels src/multivariate/vecm/granger.jl"
  - id: mem-vecm-types
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/vecm/types.jl
    title: "MacroEconometricModels src/multivariate/vecm/types.jl"
---

When unit-root `I(1)` series share stationary long-run equilibria, estimating a [VAR in first differences](var.md) discards equilibrium-correction information while an unrestricted VAR in levels sacrifices efficiency. Use `select.vecm-rank` first (or pair with `test.johansen` from [cointegration testing](../teststat/cointegration.md)) to determine the cointegrating rank $r$ sequentially via Johansen `trace` (default) or `max_eigen` statistics at nominal size `--significance` (`0.05`, in `(0, 1)`).[^pillar-mvf][^doc-recipes] Note that `select.vecm-rank` accepts three `--deterministic` specifications (`none`, `constant`, `trend`), whereas `estimate.multivariate.vecm` accepts all five Johansen cases (`none`, `constant`, `unrestricted_constant`, `trend`, `unrestricted_trend`).[^pillar-mvf][^pillar-mve]

`estimate.multivariate.vecm` fits the `VECM(p)` representation (where `--lags` specifies the **VAR-in-levels** lag order $p \ge 1$, giving $p - 1$ difference lags) using either Johansen reduced-rank maximum likelihood (`johansen`, default) or two-step `engle_granger` OLS.[^pillar-mve] Leaving `--rank auto` (default) delegates rank selection automatically at `--significance`, or pass an integer string (such as `"1"` or `"2"`) to impose a theoretical rank directly.[^pillar-mve] Persisted `VECMModel` handles dispatch to equilibrium-preserving `forecast.run`, `irf`, `fevd`, `hd`, `report`, and `plot`.[^pillar-mve] In `frdc v2.1.2`, `_views_for_vecm_model` emits multi-view JSON tables: `result`, `cointegration` (long-format `beta`/`alpha` blocks with `block`, `variable`, `ec_vector`, `value`), and `fit` (`p`, `rank`, `deterministic`, `method`, `loglik`, `aic`, `bic`, `hqic`, `nobs`); because `MEM.report(io, ::VECMModel)` takes no `conf_level` keyword, JSON does not apply a default `0.95` override.[^src-model-views] In `MEM v2.2.3` (`#1170`), `_estimate_vecm_engle_granger` includes the cointegrating trend in `case == 5` (`has_coint_trend = case ∈ (4, 5)`) and subtracts `alpha * tau0` from the unrestricted trend slope, while `ncoefs(m::VECMModel)` and `test_granger` match Johansen (1995) Cases 1–5 (`k_det = 0` for Cases 1–2, `1` for Cases 3–4, `2` for Case 5; Cases 2 and 4 restrict constant/trend inside the error-correction term).[^mem-vecm-est][^mem-vecm-types][^mem-vecm-granger]

To separate $n - r$ permanent common-trend shocks from $r$ transitory shocks whose long-run impact columns vanish ($\Xi B_0 = [C_{\mathrm{perm}}\; 0]$), pass the saved `VECMModel` handle to `identify.svec`.[^pillar-mvi] It implements King-Plosser-Stock-Watson (KPSW) / Gonzalo-Ng identification and optional multi-start concentrated ML (`--n-starts 5`, `--max-iter 400`) under custom $n \times n$ JSON zero-pattern matrices on the long-run multiplier (`--long-run-zeros` constraining $\Xi B_0$) and contemporaneous impact (`--short-run-zeros` constraining $B_0$), where JSON `null`, `"NaN"`, `"free"`, or `"*"` denote unconstrained free parameters.[^pillar-mvi]

# Operations and options

`estimate.multivariate.vecm` and `select.vecm-rank` accept `--data` (`handle`, **req**), `--cols` (`array_string`), `--frequency` (`daily|weekly|monthly|quarterly|semiannual|yearly|mixed|other`, default `quarterly`), and `--date-col` (`string`); `identify.svec` requires a `VECMModel` `--handle`.[^pillar-mve][^pillar-mvf][^pillar-mvi]

| Operation | CLI invocation | Options (exact `--kebab-case`, type, default, choices/bounds) | Upstream / Handle & Plot |
|---|---|---|---|
| [estimate.multivariate.vecm](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate vecm` | `--data` (`handle`, **req**); `--cols` (`array_string`); `--frequency` (`symbol`, `quarterly`, 8 freq choices); `--date-col` (`string`); `--lags` (`int`, `2`, `>=1`, levels order); `--rank` (`string`, `auto`, `'auto'` or int `>=0`); `--deterministic` (`symbol`, `constant`, `none\|constant\|unrestricted_constant\|trend\|unrestricted_trend`); `--method` (`symbol`, `johansen`, `johansen\|engle_granger`); `--significance` (`float`, `0.05`, `(0,1)`) | `estimate_vecm` · produces `VECMModel` handle, `supports_plot=true` |
| [identify.svec](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify svec` | `--handle` (`handle`, **req**, `VECMModel`); `--shock-names` (`array_string`); `--long-run-zeros` (`json`, $n\times n$ pattern on $\Xi B_0$, `null`/`"NaN"`=free); `--short-run-zeros` (`json`, $n\times n$ pattern on $B_0$, `null`/`"NaN"`=free); `--n-starts` (`int`, `5`, `>=1`); `--max-iter` (`int`, `400`, `>=1`) | `identify_svec` · produces `SVECResult` handle, `supports_plot=true` |
| [select.vecm-rank](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_factor_select.jl) | `frdc select vecm-rank` | `--data` (`handle`, **req**); `--cols` (`array_string`); `--frequency` (`symbol`, `quarterly`, 8 freq choices); `--date-col` (`string`); `--lags` (`int`, `2`, `>=1`, levels order); `--criterion` (`symbol`, `trace`, `trace\|max_eigen`); `--significance` (`float`, `0.05`, `(0,1)`); `--deterministic` (`symbol`, `constant`, `none\|constant\|trend`) | `select_vecm_rank` · tabular output only (`produces_handle=false`, `supports_plot=false`) |

# Examples

```bash
# 1. Sequential Johansen trace rank test on Danish money-demand system
frdc select vecm-rank --data :denmark --cols LRM,LRY,IBO,IDE --lags 2 \
  --criterion trace --significance 0.05 --deterministic constant

# 2. Estimate rank-1 VECM(2) with restricted constant and equilibrium-preserving forecast
frdc estimate multivariate vecm --data :denmark --cols LRM,LRY,IBO,IDE \
  --lags 2 --rank 1 --deterministic constant --method johansen --save vecm1.jld2
frdc forecast run --handle vecm1.jld2 --horizons 8

# 3. Structural VEC permanent-transitory identification (with optional JSON zero masks)
frdc --seed 42 identify svec --handle vecm1.jld2 \
  --shock-names perm1,perm2,perm3,trans1 --n-starts 5 --max-iter 400 --save svec1.jld2
```

# See also

* [Cointegration Tests](../teststat/cointegration.md) - `test.johansen` (MacKinnon-Haug-Michelis and Osterwald-Lenum critical values) and single-equation tests.
* [Unit Root Tests](../teststat/unit-root.md) - verifying `I(1)` integration orders before VECM specification.
* [Reduced-Form VAR, Recursive Quantile VAR, and Lag-Order Selection](var.md) - lag selection and stationary VAR modeling.
* [Economic SVAR Identification: Zero, Long-Run, Sign, Narrative, Proxy, and Max-Share](svar-economic.md) - stationary SVAR long-run and zero-restriction counterparts.
* [IRFs, FEVD, Historical Decomposition, Forecasting, and Growth-at-Risk](innovation-forecast.md) - VECM forecasting and innovation accounting.

[^pillar-mve]: Friedman-cli src/pillars/multivariate_estimate.jl
[^pillar-mvf]: Friedman-cli src/pillars/multivariate_factor_select.jl
[^pillar-mvi]: Friedman-cli src/pillars/multivariate_identify.jl
[^doc-recipes]: Friedman-cli Canonical Agent Recipes
[^src-model-views]: Friedman-cli src/output/model_views.jl
[^mem-vecm-est]: MacroEconometricModels src/multivariate/vecm/estimation.jl
[^mem-vecm-granger]: MacroEconometricModels src/multivariate/vecm/granger.jl
[^mem-vecm-types]: MacroEconometricModels src/multivariate/vecm/types.jl
