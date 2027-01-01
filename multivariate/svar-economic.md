---
type: Feature
title: "Economic SVAR Identification: Zero, Long-Run, Sign, Narrative, Proxy, and Max-Share"
description: "Theory-driven structural VAR identification covering recursive Cholesky, Blanchard-Quah long-run, Amisano-Giannini A/B/AB, Haar/Arias/Uhlig zero-sign-narrative, Giacomini-Kitagawa robust Bayes, proxy SVAR, max-share FEVD, and SV-SVAR."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl
tags: [svar, cholesky, long-run, sign-restrictions, arias, narrative, proxy-svar, max-share, robust-bayes, sv-svar, frdc]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:05:00Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:07Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
sources:
  - id: pillar-mvi
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl
    title: "Friedman-cli src/pillars/multivariate_identify.jl"
  - id: pillar-mve
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl
    title: "Friedman-cli src/pillars/multivariate_estimate.jl"
  - id: doc-quickref
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/quickref.md
    title: "Friedman-cli Agent Quickref"
  - id: mem-svar-ab
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/svar/ab.jl
    title: "MacroEconometricModels src/multivariate/svar/ab.jl"
  - id: mem-maxshare
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/svar/maxshare.jl
    title: "MacroEconometricModels src/multivariate/svar/maxshare.jl"
  - id: mem-serial-reg
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/core/serial/registry.jl
    title: "MacroEconometricModels src/core/serial/registry.jl"
  - id: mem-svar-id
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/multivariate/svar/identification.jl
    title: "MacroEconometricModels src/multivariate/svar/identification.jl"
---

Economic SVAR identification recovers structural shocks $\varepsilon_t$ from reduced-form [VAR](var.md) residuals $u_t$ (or [BVAR](bvar.md) posteriors) using theoretical restrictions, external instruments, variance-share maximization, or heteroskedasticity.[^pillar-mvi][^pillar-mve] Choose the scheme that matches the weakest credible economic assumption available for your shock:

| Approach | Operation(s) | Core assumption & trade-off |
|---|---|---|
| Recursive / Long-run zero | `identify.cholesky`, `identify.long-run` | Fast, point-identified triangular impact ($B_0$) or cumulative long-run ($C(1)B_0$) zeros; sensitive to variable ordering and invalid if contemporaneous simultaneity holds (returns tables only, `produces_handle=false`). |
| General A/B/AB MLE | `estimate.multivariate.svar` | Exact or overidentified Amisano-Giannini $A u_t = B \varepsilon_t$ constraints; enables LR tests of overidentifying restrictions, requires `null`/`"NaN"`/`"free"`/`"*"` JSON masks. Without `--long-run-matrix` (used internally by `identify.svec`), `long_run_pattern` accepts only the Blanchard-Quah closed form (`A = I`, `B` free, upper-triangular zeros on `C(1)B`); mixed short- and long-run `ab_model` patterns throw `ArgumentError`.[^mem-svar-ab] |
| Pure sign / Penalty | `identify.sign`, `identify.uhlig` | Avoids dogmatic zeros; `identify.sign` draws uniform Haar rotations (set-identified, `sign`/`irf_sign` only), while `identify.uhlig` selects a unique rotation via Mountford-Uhlig penalty optimization (sensitive to penalty scaling). |
| Zero + sign / Narrative | `identify.arias`, `identify.arias-bayesian`, `identify.narrative` | Arias-Rubio-Ramírez-Waggoner null-space importance sampling corrects naive rejection bias via volume-element weights; `identify.narrative` adds Antolín-Díaz & Rubio-Ramírez historical shock-sign and contribution-dominance events to sharpen wide identified sets. |
| Prior-robust Bayes | `identify.robust-bayes` | Directly addresses the Baumeister-Hamilton (2015) critique that uniform Haar rotation priors inject unintended informativeness: computes Giacomini-Kitagawa prior-robust credible bounds over a `BVARPosterior` (`optimize` or `draws` solver, `68%` default). |
| External instrument | `identify.proxy` | Point-identifies selected shock column(s) via Mertens-Ravn / Stock-Watson instruments (`--instruments`) with zero timing assumptions; requires relevance and exogeneity (`unit_effect` or `unit_variance` normalization; see [weak-IV and overidentification tests](../teststat/specification-iv.md)). |
| Max-share FEVD | `identify.max-share` | Extracts orthogonal shock(s) explaining the largest share of `--target` forecast-error variance over `--horizons` (time domain, e.g. `0:20`) or `--band` (frequency band `[omega_low, omega_high]` with $0 \le \omega_1 < \omega_2 \le \pi$, mutually exclusive with `--horizons` and `--cumulative`); suits Barsky-Sims news or business-cycle shocks.[^mem-maxshare] |
| Stochastic-volatility SVAR | `estimate.multivariate.sv-svar` | Point-identifies simultaneous effects through Bertsche-Braun KSC EM heteroskedasticity (`--hetero` 0/1 mask per shock) without zero/sign restrictions; requires time-varying shock variances. |

For JSON `--restrictions` in `identify.arias`, `identify.arias-bayesian`, `identify.narrative`, `identify.uhlig`, and `identify.robust-bayes`, pass either a JSON array of objects, a single restriction object, or a wrapper object keyed by `zeros`, `zero`, `signs`, `sign`, `narrative`, `bounds`, or `restrictions`.[^pillar-mvi] Supported `type` values are `zero`/`irf_zero`, `long_run_zero`/`long_run`, `a0_zero`, `aplus_zero`, `sign`/`irf_sign`, `a0_sign`, `aplus_sign`, `cumulative`, `magnitude_bound`/`magnitude`, `elasticity_bound`/`elasticity`, `fevd_share`/`fevd`, `narrative_shock`, and `narrative_contribution`.[^pillar-mvi] Remember the Rubio-Ramírez-Waggoner-Zha equation convention: `a0_zero`/`a0_sign` constrain contemporaneous structural equations $A_0$, whereas `zero`/`sign` constrain impact and dynamic impulse responses $B_0 = A_0^{-T}$.[^pillar-mvi] Note also that `identify.sign` rejects non-sign types (directing you to `identify.arias`), and Bayesian operations (`identify.arias-bayesian`, `identify.robust-bayes`) require a `BVARPosterior` handle and follow the `68%` credible-set convention.[^pillar-mvi][^doc-quickref]

# Operations and options

Note two handle patterns: `estimate.multivariate.svar` accepts either `--handle` (`VARModel`) or `--data` (with `--lags`, `--cols`, `--frequency`, `--date-col`), while `identify.arias-bayesian` and `identify.robust-bayes` require a `BVARPosterior` `--handle`; all other `identify.*` ops require a `VARModel` `--handle`.[^pillar-mvi][^pillar-mve] For persistence, all 26 top-level SVAR identification result types in `_SERIALIZABLE_TYPES` (`SVARModel`, `SVARMAModel`, `ProxySVARResult` [now storing 1-based column indices in `.shocks`], `MaxShareResult`, `SVECResult`, `ICASVARResult`, `NonGaussianMLResult`, `LMSSVARResult`, `SVARHypothesisTest`, `NonGaussianDiagnostics`, `NonGaussianGMMResult`, `LanneLuotoGMMResult`, `GMMMomentSelectionResult`, `FundamentalnessTestResult`, `SufficientInformationTestResult`, `LewisTVVResult`, `MarkovSwitchingSVARResult`, `GARCHSVARResult`, `SmoothTransitionSVARResult`, `ExternalVolatilitySVARResult`, `SVSVARResult`, `AriasSVARResult`, `UhligSVARResult`, `BayesianSetIdentifiedSVAR`, `SignIdentifiedSet`, and `RobustBayesResult`) serialize to JLD2 v2 handles.[^mem-serial-reg][^mem-svar-id] By contrast, `identify.cholesky` and `identify.long-run` return `impact_matrix` (`B0`) and `rotation_matrix` (`Q`) tables only (`produces_handle=false`, `supports_plot=false`); use `estimate.multivariate.svar --pattern recursive|blanchard_quah` (or DAG `$step` chaining) when a persisted `SVARModel` handle is needed.[^pillar-mvi][^pillar-mve]

| Operation | CLI invocation | Options (exact `--kebab-case`, type, default, choices/bounds) | Upstream / Handle & Plot |
|---|---|---|---|
| [estimate.multivariate.svar](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate svar` | `--handle` (`handle`, opt `VARModel`); `--data` (`handle`, opt); `--cols` (`array_string`); `--frequency` (`symbol`, `quarterly`, 8 freq choices); `--date-col` (`string`); `--lags` (`int`, `2`, `>=1`); `--pattern` (`symbol`, `recursive`, `recursive\|blanchard_quah\|a_model\|b_model\|ab_model`); `--a-matrix` (`json`, 2D mask); `--b-matrix` (`json`, 2D mask); `--long-run-pattern` (`json`, 2D mask for `ab_model`); `--long-run-matrix` (`json`, $C(1)$ override); `--n-starts` (`int`, `5`, `>=1`); `--max-iter` (`int`, `400`, `>=1`); `--shock-names` (`array_string`) | `estimate_svar` · produces `SVARModel` handle, `supports_plot=true` |
| [estimate.multivariate.sv-svar](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate sv-svar` | `--data` (`handle`, **req**); `--cols` (`array_string`); `--frequency` (`symbol`, `quarterly`, 8 freq choices); `--date-col` (`string`); `--lags` (`int`, `2`, `>=1`); `--shock-names` (`array_string`); `--hetero` (`array_int`, 0/1 mask); `--smoother` (`symbol`, `ksc`, `ksc`); `--max-iter` (`int`, `500`, `>=1`); `--tol` (`float`, `0.001`, `>0`); `--b-iter` (`int`, `5`, `>=1`); `--gibbs-burn` (`int`, `5`, `>=0`); `--gibbs-draws` (`int`, `100`, `>=1`); `--init` (`symbol`, `ols_chol`, `ols_chol\|haar`); `--phi-init` (`float`, `0.9`); `--s-init` (`float`, `0.2`, `>0`); `--theta-grid` (`int`, `12`, `>=1`) | `estimate_sv_svar` · produces handle, `supports_plot=true` |
| [identify.cholesky](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify cholesky` | `--handle` (`handle`, **req**, `VARModel`) | `identify_cholesky` · `impact_matrix` + `rotation_matrix` tables (`produces_handle=false`, `supports_plot=false`) |
| [identify.long-run](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify long-run` | `--handle` (`handle`, **req**, `VARModel`) | `identify_long_run` · `impact_matrix` + `rotation_matrix` tables (`produces_handle=false`, `supports_plot=false`) |
| [identify.sign](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify sign` | `--handle` (`handle`, **req**, `VARModel`); `--restrictions` (`json`, **req**, `sign`/`irf_sign` only); `--horizons` (`int`, `20`, `>=1`); `--max-draws` (`int`, `1000`, `>=1`); `--store-all` (`bool`, `true`); `--shock-names` (`array_string`) | `identify_sign` · produces `SignIdentifiedSet` handle (or tables if `--no-store-all`), `supports_plot=true` |
| [identify.uhlig](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify uhlig` | `--handle` (`handle`, **req**, `VARModel`); `--restrictions` (`json`, **req**); `--horizons` (`int`, `20`, `>=1`); `--shock-names` (`array_string`); `--n-starts` (`int`, `50`, `>=1`); `--n-refine` (`int`, `10`, `>=1`); `--max-iter-coarse` (`int`, `500`, `>=1`); `--max-iter-fine` (`int`, `2000`, `>=1`); `--tol-coarse` (`float`, `0.0001`, `>0`); `--tol-fine` (`float`, `1e-8`, `>0`); `--penalty-weight` (`float`, `100`, `>0`); `--scale` (`symbol`, `diff`, `diff\|residual\|none\|unit`) | `identify_uhlig` · produces handle, `supports_plot=true` |
| [identify.arias](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify arias` | `--handle` (`handle`, **req**, `VARModel`); `--restrictions` (`json`, **req**); `--horizons` (`int`, `20`, `>=1`); `--n-draws` (`int`, `1000`, `>=1`); `--n-rotations` (`int`, `1000`, `>=1`); `--compute-weights` (`bool`, `true`); `--normalize-weights` (`bool`, `true`); `--check-id` (`bool`, `true`); `--n-narrative-sims` (`int`, `1000`, `>=1`); `--shock-names` (`array_string`) | `identify_arias` · produces handle, `supports_plot=true` |
| [identify.arias-bayesian](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify arias-bayesian` | `--handle` (`handle`, **req**, `BVARPosterior`); `--restrictions` (`json`, **req**); `--horizons` (`int`, `20`, `>=1`); `--data` (`handle`, optional override); `--n-rotations` (`int`, `100`, `>=1`); `--quantiles` (`array_float`, `[0.16,0.5,0.84]`); `--compute-weights` (`bool`, `true`); `--n-narrative-sims` (`int`, `1000`, `>=1`) | `identify_arias_bayesian` · produces handle, `supports_plot=true` |
| [identify.narrative](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify narrative` | `--handle` (`handle`, **req**, `VARModel`); `--restrictions` (`json`, **req**); `--horizons` (`int`, `20`, `>=1`); `--n-draws` (`int`, `1000`, `>=1`); `--n-rotations` (`int`, `1000`, `>=1`); `--n-narrative-sims` (`int`, `1000`, `>=1`); `--shock-names` (`array_string`) | `identify_narrative` · produces handle, `supports_plot=true` |
| [identify.proxy](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify proxy` | `--handle` (`handle`, **req**, `VARModel`); `--instruments` (`handle`, **req**); `--instrument-cols` (`array_string`); `--shocks` (`array_int`, 1-based); `--normalize` (`symbol`, `unit_effect`, `unit_effect\|unit_variance`); `--align` (`bool`, `true`); `--normalize-var` (`string`, `1`); `--normalize-value` (`float`, `1`); `--instrument-names` (`array_string`); `--shock-names` (`array_string`) | `identify_proxy` · produces handle, `supports_plot=true` |
| [identify.max-share](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify max-share` | `--handle` (`handle`, **req**, `VARModel`); `--target` (`string`, `1`); `--horizons` (`array_int`, e.g. `0:20`); `--band` (`array_float`, `[low,high]`, exclusive w/ `--horizons`); `--cumulative` (`bool`, `false`); `--n-shocks` (`int`, `1`, `>=1`); `--n-quad` (`int`, `32`, `>=1`); `--shock-names` (`array_string`) | `identify_max_share` · produces handle, `supports_plot=true` |
| [identify.robust-bayes](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/multivariate_identify.jl) | `frdc identify robust-bayes` | `--handle` (`handle`, **req**, `BVARPosterior`); `--restrictions` (`json`, **req**); `--horizons` (`int`, `20`, `>=1`); `--shock-names` (`array_string`); `--conf-level` (`float`, `0.68`, `(0,1)`); `--solver` (`symbol`, `optimize`, `optimize\|draws`); `--n-draws` (`int`, `200`, `>=1`); `--n-rotations` (`int`, `100`, `>=1`); `--data` (`handle`, optional override) | `identify_robust_bayes` · produces handle, `supports_plot=true` |

# Examples

```bash
# 1. Fit baseline VAR(2) and BVAR(2) on Danish macro data
frdc estimate multivariate var --data :denmark --cols LRM,LRY,IBO --lags 2 --save var3.jld2
frdc --seed 42 estimate multivariate bvar --data :denmark --cols LRM,LRY,IBO --lags 2 --prior minnesota --n-draws 200 --save bvar3.jld2

# 2. Point-identified zero restrictions: Cholesky, Blanchard-Quah, and AB-model MLE
frdc identify cholesky --handle var3.jld2
frdc identify long-run --handle var3.jld2
frdc --seed 42 estimate multivariate svar --handle var3.jld2 --pattern a_model \
  --a-matrix '[[1,0,0],[null,1,0],[null,null,1]]' --n-starts 5 --save svar_a.jld2

# 3. Arias zero+sign, Antolin-Diaz-Rubio-Ramirez narrative, and Giacomini-Kitagawa robust Bayes
frdc --seed 42 identify arias --handle var3.jld2 --horizons 12 --n-draws 200 --n-rotations 500 \
  --restrictions '{"zeros":[{"variable":"LRY","shock":3,"horizon":0}],"signs":[{"variable":"IBO","shock":3,"sign":"positive","horizons":"0:1"}]}' \
  --save arias.jld2
frdc --seed 42 identify narrative --handle var3.jld2 --horizons 12 --n-draws 100 --n-rotations 500 \
  --restrictions '[{"type":"sign","variable":"IBO","shock":1,"sign":"+","horizon":0},{"type":"narrative_shock","shock":1,"dates":[10],"sign":"+"}]' \
  --save narr.jld2
frdc --seed 42 identify robust-bayes --handle bvar3.jld2 --horizons 12 --conf-level 0.68 --solver optimize \
  --restrictions '[{"type":"sign","variable":"LRM","shock":1,"sign":"positive","horizons":"0:1"}]' \
  --save rbayes.jld2

# 4. Proxy SVAR (with external instrument file) and Max-Share FEVD (time domain vs frequency band)
frdc identify proxy --handle var3.jld2 --instruments external_iv.csv --instrument-cols iv1 \
  --normalize unit_effect --normalize-var IBO --normalize-value 0.25 --save proxy.jld2
frdc identify max-share --handle var3.jld2 --target LRY --horizons 0:20 --save maxshare_t.jld2
frdc identify max-share --handle var3.jld2 --target LRY --band 0.2,1.0 --n-quad 32 --save maxshare_f.jld2
```

# See also

* [Reduced-Form VAR, Recursive Quantile VAR, and Lag-Order Selection](var.md) - fitting the `VARModel` handle required by classical and set-identified SVAR ops.
* [Bayesian VAR, Time-Varying Parameter VAR, and Mixed-Frequency VAR](bvar.md) - generating `BVARPosterior` handles for `identify.arias-bayesian` and `identify.robust-bayes`.
* [Statistical and Heteroskedastic SVAR Identification](svar-statistical.md) - non-Gaussian ICA/ML, Markov-switching, GARCH, and Lewis TVV alternatives.
* [Local Projections and Causal Dynamic Effects](local-projections.md) - single-equation LP, LP-IV, and structural LP complements.
* [Forecast Comparison, Encompassing, Granger Causality, SVAR Fundamentalness, and QFM Spanning Tests](../teststat/forecast-svar-tests.md) - SVAR hypothesis, non-Gaussianity, independence, fundamentalness, sufficient-information, and Granger tests.

[^pillar-mvi]: Friedman-cli src/pillars/multivariate_identify.jl
[^pillar-mve]: Friedman-cli src/pillars/multivariate_estimate.jl
[^doc-quickref]: Friedman-cli Agent Quickref
[^mem-svar-ab]: MacroEconometricModels src/multivariate/svar/ab.jl
[^mem-maxshare]: MacroEconometricModels src/multivariate/svar/maxshare.jl
[^mem-serial-reg]: MacroEconometricModels src/core/serial/registry.jl
[^mem-svar-id]: MacroEconometricModels src/multivariate/svar/identification.jl
