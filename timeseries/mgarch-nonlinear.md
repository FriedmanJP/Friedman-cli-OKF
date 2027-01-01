---
type: Feature
title: "Multivariate GARCH (CCC, DCC, BEKK) and Threshold or Markov-Switching Regimes"
description: "Multivariate conditional covariance models (CCC, Engle/Aielli DCC, scalar and diagonal BEKK) paired with Hansen threshold, SETAR, smooth-transition STAR, and Hamilton Markov-switching regime models."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl
tags: [mgarch, ccc, dcc, bekk, threshold, setar, star, markov-switching, regime-switching]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:19Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:46:56Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:07Z", method: "machine-confirmed" }
sources:
  - id: src-ts-vn
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl
    title: "Friedman-cli src/pillars/timeseries_vol_nonlinear.jl"
  - id: doc-contract
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/agent-contract.md
    title: "Friedman-cli Agent Contract"
  - id: src-model-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/model_views.jl
    title: "Friedman-cli src/output/model_views.jl"
  - id: src-confint-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/confint_views.jl
    title: "Friedman-cli src/output/confint_views.jl"
  - id: mem-star
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/timeseries/nonlinear/star.jl
    title: "MacroEconometricModels src/timeseries/nonlinear/star.jl"
  - id: mem-threshold
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/timeseries/nonlinear/threshold.jl
    title: "MacroEconometricModels src/timeseries/nonlinear/threshold.jl"
---

This concept pairs multivariate conditional covariance estimation with nonlinear regime-switching regressions from `src/pillars/timeseries_vol_nonlinear.jl`.[^src-ts-vn] For multivariate return matrices (`T x n`, optionally subsetted via `--cols`), start with Bollerslev `ccc` when constant correlations suffice, step up to `dcc` (`--correction none` for Engle DCC or `aielli` for consistent cDCC) when correlations co-move across calm and crisis episodes, or fit `bekk` (`--kind scalar|diagonal`) when cross-asset variance spillovers must be modeled directly in positive-definite quadratic form.[^src-ts-vn]

For state-dependent conditional means, pick between sharp observable thresholds, smooth observable transitions, and latent discrete Markov states. `estimate.timeseries.threshold` (requiring `--dep`, with optional `--indep`, `--threshold-col`, `--data-x`, `--data-q`) and self-exciting `estimate.timeseries.setar` (`--delay` accepts `'auto'`, an int `>= 1`, or a range `'a:b'`) implement Hansen (1996, 2000) threshold inference with bootstrap linearity testing (`--linearity`, `--n-boot 1000`) and a **`0.68`** default threshold CI (`--conf-level`, matching the macro/threshold CI rule; pass `--het` for heteroskedasticity-corrected bands).[^src-ts-vn][^doc-contract] `estimate.timeseries.star` replaces abrupt switches with smooth `lstr1`, `lstr2`, or `estr` transitions (`--type auto` selects via Terasvirta sequential tests; omit `--transition-col`/`--data-s` for self-exciting `y_{t-d}`). For unobserved regimes, `estimate.timeseries.ms` requires `--dep` (running a univariate switching mean when `--indep` and `--data-x` are omitted, or a switching regression otherwise) and `estimate.timeseries.ms-ar` fits Hamilton's `MS-AR(p)` via EM/MLE across `--k-regimes` with optional `--switching-variance`.[^src-ts-vn]

All eight operations emit persistable, plottable `.jld2` handles (`produces_handle = true`, `supports_plot = true`).[^src-ts-vn] In `frdc v2.1.2`, `src/output/model_views.jl` emits structured multi-view JSON tables: `MSModel` (`ms`, `ms-ar`) exposes 6 views (`result`, `transition`, `regime_dynamics`, `fit`, `smoothed_probs`, `filtered_probs`); `STARModel` exposes `result`, `fit`, `thresholds`, and `transition_weights`; `ThresholdModel` exposes `result`, `thresholds`, and `fit` (reading `linearity.sup_lm`/`linearity.pvalue_lm`); and `AbstractMGARCHModel` (`ccc`, `dcc`, `bekk`) exposes `result` and `fit`.[^src-model-views] Because `MEM.report` does not expose a `conf_level` keyword on `MSModel`, `STARModel`, or `AbstractMGARCHModel`, `_report_supports_conf_level` returns `false`, so JSON retains their native `0.68` (`DEFAULT_CI_MACRO`) intervals matching `frdc report`.[^src-confint-views] In `MEM v2.2.3` (`#1169`), `STARModel` `forecast` centers and applies Stine (1987) `sqrt(n / (n - npar))` (`npar = 2*m.k + 1 + length(m.c)`) DoF rescaling, while SETAR `ThresholdModel` `forecast` applies within-regime `sqrt(n_r / (n_r - k))` rescaling (or `2*m.k` when falling back to the full sample for an empty regime).[^mem-star][^mem-threshold] Place global `--seed` before `threshold` or `setar` to fix bootstrap linearity draws; for nonlinear multi-horizon impulse responses in multivariate systems, see [local projections](../multivariate/local-projections.md), and for univariate GARCH margins feeding CCC/DCC, see [univariate volatility](volatility.md).

# Operations and options

| Operation | CLI invocation | Options (`--kebab-case`, type, default, choices/bounds) | Upstream / Handle & Plot |
|---|---|---|---|
| [estimate.timeseries.ccc](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries ccc` | `--data` (`string`, req); `--cols` (`array_string`, opt); `--garch-order` (`int`, default `1`, `>=0`); `--arch-order` (`int`, default `1`, `>=0`) | `estimate_ccc`; aliases `ccc`, `ccc garch`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.dcc](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries dcc` | `--data` (`string`, req); `--cols` (`array_string`, opt); `--garch-order` (`int`, default `1`, `>=0`); `--arch-order` (`int`, default `1`, `>=0`); `--correction` (`symbol`, default `none`, `none\|aielli`); `--max-iter` (`int`, default `2000`, `>=1`) | `estimate_dcc`; aliases `dcc`, `dcc garch`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.bekk](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries bekk` | `--data` (`string`, req); `--cols` (`array_string`, opt); `--kind` (`symbol`, default `scalar`, `scalar\|diagonal`); `--max-iter` (`int`, opt, `>=1`) | `estimate_bekk`; alias `bekk`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.threshold](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries threshold` | `--data` (`string`, req); `--dep` (`string`, req); `--indep` (`array_string`, opt); `--threshold-col` (`string`, opt); `--data-x` (`string`, opt); `--data-q` (`string`, opt); `--include-intercept` (`bool`, default `true`); `--trim` (`float`, default `0.15`, `>=0,<0.5`); `--linearity` (`bool`, default `true`); `--n-boot` (`int`, default `1000`, `>=1`); `--conf-level` (`float`, default `0.68`, `>0,<1`); `--het` (`bool`, default `false`) | `estimate_threshold`; aliases `threshold regression`, `hansen threshold`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.setar](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries setar` | `--data` (`string`, req); `--col` (`string`, opt); `--ar-order` (`int`, default `1`, `>=0`); `--delay` (`string`, default `1`, `'auto'`, int `>=1`, or `'a:b'`); `--trim` (`float`, default `0.15`, `>=0,<0.5`); `--linearity` (`bool`, default `true`); `--n-boot` (`int`, default `1000`, `>=1`); `--conf-level` (`float`, default `0.68`, `>0,<1`); `--het` (`bool`, default `false`) | `estimate_setar`; aliases `setar`, `threshold ar`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.star](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries star` | `--data` (`string`, req); `--col` (`string`, opt); `--ar-order` (`int`, default `1`, `>=0`); `--transition-col` (`string`, opt); `--data-s` (`string`, opt); `--delay` (`int`, default `1`, `>=1`); `--type` (`symbol`, default `auto`, `auto\|lstr1\|lstr2\|estr`); `--n-gamma` (`int`, default `15`, `>=1`); `--n-c` (`int`, default `15`, `>=1`); `--max-iter` (`int`, default `1000`, `>=1`) | `estimate_star`; aliases `star`, `lstr`, `estr`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.ms](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries ms` | `--data` (`string`, req); `--dep` (`string`, req); `--indep` (`array_string`, opt); `--data-x` (`string`, opt); `--include-intercept` (`bool`, default `true`); `--k-regimes` (`int`, default `2`, `>=1`); `--switching-variance` (`bool`, default `true`); `--max-iter` (`int`, default `1000`, `>=1`); `--tol` (`float`, opt, `>0`) | `estimate_ms`; aliases `ms`, `markov switching`, `regime switching`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.ms-ar](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries ms-ar` | `--data` (`string`, req); `--col` (`string`, opt); `--ar-order` (`int`, default `1`, `>=0`); `--k-regimes` (`int`, default `2`, `>=1`); `--switching-variance` (`bool`, default `true`); `--max-iter` (`int`, default `1000`, `>=1`); `--tol` (`float`, opt, `>0`) | `estimate_ms_ar`; aliases `msar`, `ms ar`; `in=false`, `out=true`, `plot=true` |

# Examples

```bash
# Multivariate GARCH: CCC, Aielli cDCC, and diagonal BEKK on simulated returns
frdc --seed 7 data simulate --dgp mgarch --n-obs 400 --save mg.jld2
frdc estimate timeseries ccc --data mg.jld2 --garch-order 1 --arch-order 1 --save ccc.jld2
frdc estimate timeseries dcc --data mg.jld2 --correction aielli --save cdcc.jld2
frdc estimate timeseries bekk --data mg.jld2 --kind diagonal --save bekk.jld2

# Hansen threshold regression & self-exciting SETAR with bootstrap linearity test
frdc --seed 42 estimate timeseries threshold --data :denmark --dep LRM --indep LRY,IBO --threshold-col IDE --n-boot 500 --het --save thr.jld2
frdc --seed 42 estimate timeseries setar --data :gnp_hamilton --ar-order 2 --delay auto --n-boot 500 --save setar.jld2

# Smooth-transition STAR and Hamilton MS-AR(4) on GNP growth
frdc estimate timeseries star --data :gnp_hamilton --ar-order 2 --type auto --save star.jld2
frdc estimate timeseries ms-ar --data :gnp_hamilton --ar-order 4 --k-regimes 2 --switching-variance --save msar.jld2
```

# See also

* [ARCH, GARCH, Asymmetric and Long-Memory GARCH, GARCH-MIDAS, and Stochastic Volatility](volatility.md) - univariate volatility margins and Bayesian SV.
* [Structural Break Tests](../teststat/structural-breaks.md) - deterministic break testing vs endogenous threshold/Markov regimes.
* [Local Projections](../multivariate/local-projections.md) - state-dependent multivariate impulse responses.
* [Statistical SVAR Identification](../multivariate/svar-statistical.md) - volatility-regime and smooth-transition structural identification.
* [Data Simulation and IO](../data/io.md) - `mgarch` and `regime_switching` synthetic DGPs for benchmarking.

[^src-ts-vn]: Friedman-cli src/pillars/timeseries_vol_nonlinear.jl
[^doc-contract]: Friedman-cli Agent Contract
[^src-model-views]: Friedman-cli src/output/model_views.jl
[^src-confint-views]: Friedman-cli src/output/confint_views.jl
[^mem-star]: MacroEconometricModels src/timeseries/nonlinear/star.jl
[^mem-threshold]: MacroEconometricModels src/timeseries/nonlinear/threshold.jl
