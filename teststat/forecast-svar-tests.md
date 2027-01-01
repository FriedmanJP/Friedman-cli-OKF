---
type: Feature
title: "Forecast Comparison, Encompassing, Granger Causality, SVAR Fundamentalness, and QFM Spanning Tests"
description: "Diebold-Mariano/HLN, Clark-West, Mincer-Zarnowitz, and encompassing forecast tests, pairwise/block Granger causality, SVAR hypothesis, non-Gaussianity, independence, fundamentalness, and sufficient-information tests, plus QFM spanning and loading-constancy tests."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl
tags: [teststat, forecast-evaluation, diebold-mariano, clark-west, encompassing, mincer-zarnowitz, granger, svar, fundamentalness, qfm]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:10Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:22Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:45:34Z", method: "machine-confirmed" }
sources:
  - id: src-teststat-pd
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl
    title: "Friedman-cli src/pillars/teststat_panel_diag.jl"
  - id: src-test-meta
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/test_meta.jl
    title: "Friedman-cli src/output/test_meta.jl"
  - id: src-error-policy
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/error_policy.jl
    title: "Friedman-cli src/output/error_policy.jl"
  - id: src-errors
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/errors.jl
    title: "Friedman-cli src/output/errors.jl"
  - id: changelog-v210
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/CHANGELOG.md
    title: "Friedman-cli v2.1.0 CHANGELOG"
  - id: test-contracts-ts
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/test/contracts/test_contracts_teststat_full.jl
    title: "Friedman-cli teststat contract test suite"
---

Forecast evaluation, causality, structural-VAR identification, and quantile-factor diagnostic tests are all registered in `src/pillars/teststat_panel_diag.jl`; in `frdc v2.1.2`, 13 of 14 ops set `supports_plot = true` (`O, P` or `H, O, P`, including `test.encompassing`), and only `test.granger-all` sets `produces_handle = false` and `supports_plot = false` (`H`).[^src-teststat-pd] (`MacroEconometricModels` `v2.2.2` also adds `plot_result` dispatches for `ForecastEncompassingResult` and upstream-only `MontielOleaPfluegerF`.) In `frdc v2.1.2`, `test.mincer-zarnowitz` and `test.encompassing` enforce closed 5-value `:kernel` choices (`bartlett`, `parzen`, `qs`, `quadratic_spectral`, `tukey_hanning`), and envelopes attach structured `meta.test_metadata` across `DMTestResult`, `ClarkWestResult`, `MincerZarnowitzResult`, `ForecastEncompassingResult`, `GrangerCausalityResult`, `SVARHypothesisTest`, `FundamentalnessTestResult`, `SufficientInformationTestResult`, and `QFMLoadingConstancyTest`.[^src-teststat-pd][^src-test-meta] Forecast evaluation covers four data-level tests: `test.diebold-mariano` (with Harvey-Leybourne-Newbold finite-sample correction `--hln true` by default and virtual-ID self-heal alias `test.dm` documented in v2.1.0), `test.clark-west` (nested-model comparison defaulting to `--alternative greater`), `test.mincer-zarnowitz` (forecast unbiasedness), and `test.encompassing` (Chong-Hendry / HLN encompassing).[^src-teststat-pd][^changelog-v210] On `test.diebold-mariano` and `test.clark-west`, a 2-column matrix defaults to error columns 1 and 2, whereas a dataset with `>= 3` columns requires **either** both `--col1` and `--col2` (errors) **or** all three of `--actual`, `--fc1`, and `--fc2` (partial triples fail with `usage/missing-required`, exit `2`, `retryable: false`, `fixable_by_args: true` via canonical `error_policy`).[^src-teststat-pd][^src-error-policy][^src-errors][^test-contracts-ts]

For VAR/VECM causality and structural shock validation from [Reduced-Form VAR and BVAR](../multivariate/var.md) and [Statistical SVAR Identification](../multivariate/svar-statistical.md), `test.granger` evaluates pairwise or block Granger non-causality (note `--cause` is `:array_string` and `VECMModel` handles accept only a **single** cause variable), while `test.granger-all` prints all pairwise tests for a `VARModel` (`produces_handle = false`).[^src-teststat-pd][^test-contracts-ts] Non-Gaussian and invertibility diagnostics cover `test.shock-gaussianity`, `test.shock-independence`, `test.gaussian-vs-nongaussian` (seeded LR test across five non-Gaussian families), `test.fundamentalness` (higher-order moment test), `test.sufficient-information` (Forni-Gambetti 2014 test combining a VAR/SVAR handle or shock matrix with a panel matrix or `FactorModel` handle), and `test.svar-hypothesis` (six hypothesis families: `recursiveness`, `impact_zero` `[i,j]` pairs, `impact_linear` 2D `R` + optional `rhs`, `long_run` `[i,j]` pairs, `horizon_irf` `[i,j,h]` triples, and `matrix` for `LanneLuotoGMMResult` — taking an `n x n` matrix without `--rhs`, or `R` with `k`, `n^2`, or `n(n-1)` columns when `--rhs` is given; `LMSSVARResult` uses `wald|lr|lm` and requires runtime `n_boot >= 1`, while `LanneLuotoGMMResult` uses `gmm_lr|wald` and ignores `--bootstrap`/`--cov-type`).[^src-teststat-pd][^test-contracts-ts]

Finally, two tests evaluate Quantile Factor Models from [Factor Models and QFM](../multivariate/factors.md): `test.qfm-spanning` checks whether extracted quantile factors are spanned by PCA factors (from `--pca-handle`, `--data`, or internal estimation), and `test.qfm-loading-constancy` runs a block/i.i.d./wild bootstrap test comparing factor loadings across `--tau1` and `--tau2` (pass `--no-threaded` on RAM-constrained hosts since `--threaded` defaults to `true`).[^src-teststat-pd][^test-contracts-ts]

# Operations and options

All 14 ops use `--kebab-case` long flags; 13 ops set `produces_handle = true` and `supports_plot = true`, while `test.granger-all` is `H`-only (`produces_handle = false`, `supports_plot = false`).

| CLI invocation | Op ID | Flags, defaults, choices & bounds | Role |
|---|---|---|---|
| `frdc test clark-west` | [test.clark-west](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--col1`, `--col2`, `--actual`, `--fc1`, `--fc2` (str); `--horizon` (int, default `1`, `>= 1`); `--kernel` (`rectangular\|bartlett`, default `rectangular`); `--alternative` (`two_sided\|less\|greater`, default `greater`) | O, P |
| `frdc test diebold-mariano` | [test.diebold-mariano](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--col1`, `--col2`, `--actual`, `--fc1`, `--fc2` (str); `--horizon` (int, default `1`, `>= 1`); `--kernel` (`rectangular\|bartlett`, default `rectangular`); `--alternative` (`two_sided\|less\|greater`, default `two_sided`); `--loss` (`se\|ad`, default `se`); `--hln` (bool, default `true`) | O, P |
| `frdc test encompassing` | [test.encompassing](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req, >= 3 cols); `--actual`, `--fc1`, `--fc2` (str); `--lags` (int, default `0`, `>= 0`); `--kernel` (`bartlett\|parzen\|qs\|quadratic_spectral\|tukey_hanning`, default `bartlett`) | O, P |
| `frdc test fundamentalness` | [test.fundamentalness](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: VAR/SVAR handle); `--max-lag` (int, default `6`, `>= 0`); `--moments` (array_string, default `["skew","kurt"]`); `--n-boot` (int, default `499`, `>= 0`). Forwards `rng`. | H, O, P |
| `frdc test gaussian-vs-nongaussian` | [test.gaussian-vs-nongaussian](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: VAR/SVAR handle); `--distribution` (`student_t\|mixture_normal\|mixture_normal_asym\|pml\|skew_normal`, default `student_t`). Forwards `rng`. | H, O, P |
| `frdc test granger` | [test.granger](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: `VARModel\|VECMModel`); `--cause` (array_string, req; length 1 for `VECMModel`); `--effect` (str, req) | H, O, P |
| `frdc test granger-all` | [test.granger-all](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: `VARModel`) | H |
| `frdc test mincer-zarnowitz` | [test.mincer-zarnowitz](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req, >= 2 cols); `--actual`, `--forecast` (str); `--lags` (int, default `0`, `>= 0`); `--kernel` (`bartlett\|parzen\|qs\|quadratic_spectral\|tukey_hanning`, default `bartlett`) | O, P |
| `frdc test qfm-loading-constancy` | [test.qfm-loading-constancy](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle: `QuantileFactorGrid`); `--data` (path); `--cols` (array_string); `--tau1`, `--tau2` (float, req, `(0, 1)`); `--n-factors` (str, default `"auto"`); `--n-boot` (int, default `299`, `>= 0`); `--block-length` (int, default `0`, `>= 0`); `--bootstrap` (`block\|iid\|wild`, default `block`); `--threaded` (bool, default `true`); `--max-iter` (int, default `60`, `>= 1`); `--tol` (float, default `1e-5`, `> 0`). Forwards `rng`. | H, O, P |
| `frdc test qfm-spanning` | [test.qfm-spanning](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: `QuantileFactorModel\|Grid`); `--pca-handle` (handle: `FactorModel`); `--data` (path); `--cols` (array_string); `--r-pca` (str, default `"auto"`); `--r-max` (int, `>= 1`); `--criterion` (`ic1\|ic2\|ic3`, default `ic2`); `--standardize` (bool); `--threshold` (float, default `0.5`, `> 0`) | H, O, P |
| `frdc test shock-gaussianity` | [test.shock-gaussianity](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: SVAR/ICA handle) | H, O, P |
| `frdc test shock-independence` | [test.shock-independence](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: SVAR/ICA handle); `--max-lag` (int, default `10`, `>= 0`). Forwards `rng`. | H, O, P |
| `frdc test sufficient-information` | [test.sufficient-information](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle: VAR/SVARMA/SVAR); `--data` (path: shock matrix); `--cols` (array_string); `--panel-data` (path); `--factor-handle` (handle: `FactorModel`); `--r-max` (int, default `4`, `>= 1`); `--p-f` (int, default `4`) | H, O, P |
| `frdc test svar-hypothesis` | [test.svar-hypothesis](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: `LMSSVARResult\|LanneLuotoGMMResult`); `--hypothesis` (`recursiveness\|impact_zero\|impact_linear\|long_run\|horizon_irf\|matrix`, default `recursiveness`); `--zeros` (json: `[i,j]` or `[i,j,h]`); `--restrictions` (json 2D matrix: `n x n` without `--rhs` for `matrix`); `--rhs` (array_float); `--ordering` (array_int); `--method` (`wald\|lr\|lm\|gmm_lr`); `--bootstrap` (`none\|iid\|wild`, default `none`); `--n-boot` (int, default `499`, schema `>= 0`, runtime `>= 1` on `LMSSVARResult`); `--max-iter` (int, default `500`, `>= 1`); `--tol` (float, default `1e-8`, `> 0`); `--g-tol` (float, default `1e-7`, `> 0`); `--cov-type` (`hessian\|sandwich\|opg`). Forwards `rng`. | H, O, P |

# Examples

```bash
# Forecast evaluation (actual + two forecasts in a CSV table)
frdc test diebold-mariano --data forecasts.csv --actual act --fc1 m1 --fc2 m2 --horizon 1 --loss se --hln
frdc test clark-west --data forecasts.csv --actual act --fc1 m_small --fc2 m_large --horizon 1
frdc test mincer-zarnowitz --data forecasts.csv --actual act --forecast m1 --lags 4
frdc test encompassing --data forecasts.csv --actual act --fc1 m1 --fc2 m2 --lags 4

# VAR Granger causality, non-Gaussianity, fundamentalness, and sufficient-information checks
frdc estimate multivariate var --data :denmark --cols LRM,LRY,IBO,IDE --lags 2 --save dk_var.jld2
frdc test granger --handle dk_var.jld2 --cause LRY,IBO --effect LRM
frdc test granger-all --handle dk_var.jld2
frdc --seed 20260423 test gaussian-vs-nongaussian --handle dk_var.jld2 --distribution student_t
frdc --seed 20260423 test fundamentalness --handle dk_var.jld2 --max-lag 4 --n-boot 99
frdc estimate multivariate factors --data :denmark --cols LRM,LRY,IBO,IDE --factors 2 --save dk_fac.jld2
frdc test sufficient-information --handle dk_var.jld2 --factor-handle dk_fac.jld2

# Non-Gaussian SVAR hypothesis test and QFM spanning / loading-constancy checks
frdc test svar-hypothesis --handle lms_svar.jld2 --hypothesis impact_zero --zeros '[[1,2]]' --n-boot 99
frdc test qfm-spanning --handle qfm_grid.jld2 --pca-handle dk_fac.jld2
frdc --seed 20260423 test qfm-loading-constancy --handle qfm_grid.jld2 --tau1 0.25 --tau2 0.75 --n-boot 99 --no-threaded
```

# See also

* [Statistical SVAR Identification](../multivariate/svar-statistical.md) - ICA, LMS non-Gaussian ML, and Lanne-Luoto GMM estimators feeding shock and hypothesis tests.
* [Factor Models and QFM](../multivariate/factors.md) - PCA and quantile factor models tested by `test.qfm-spanning`, `test.qfm-loading-constancy`, and `test.sufficient-information`.
* [Innovations and Forecasting](../multivariate/innovation-forecast.md) - multi-step VAR/BVAR forecast generation evaluated via Diebold-Mariano, Clark-West, Mincer-Zarnowitz, and encompassing tests.
* [Wald/LR/LM, Hausman, Weak-Instrument, Overidentification, Pre-Trend, and Distributional Tests](specification-iv.md) - `test.overidentification` for SVAR/SVEC models and nested `test.lr`/`test.lm` comparisons.

[^src-teststat-pd]: Friedman-cli src/pillars/teststat_panel_diag.jl
[^src-test-meta]: Friedman-cli src/output/test_meta.jl
[^src-error-policy]: Friedman-cli src/output/error_policy.jl
[^src-errors]: Friedman-cli src/output/errors.jl
[^changelog-v210]: Friedman-cli v2.1.0 CHANGELOG
[^test-contracts-ts]: Friedman-cli teststat contract test suite
