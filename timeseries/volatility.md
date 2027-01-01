---
type: Feature
title: "ARCH, GARCH, Asymmetric and Long-Memory GARCH, GARCH-MIDAS, and Stochastic Volatility"
description: "Univariate conditional heteroskedasticity across ARCH, GARCH, EGARCH, GJR-GARCH, APARCH, IGARCH, CGARCH, long-memory FIGARCH/FIEGARCH, mixed-frequency GARCH-MIDAS, and Bayesian stochastic volatility."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl
tags: [arch, garch, egarch, gjr-garch, aparch, igarch, figarch, cgarch, garch-midas, stochastic-volatility]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:19Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:46:56Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:07Z", method: "machine-confirmed" }
sources:
  - id: src-ts-vn
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl
    title: "Friedman-cli src/pillars/timeseries_vol_nonlinear.jl"
  - id: doc-recipes
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/recipes.md
    title: "Friedman-cli Canonical Agent Recipes"
  - id: src-model-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/model_views.jl
    title: "Friedman-cli src/output/model_views.jl"
  - id: src-confint-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/confint_views.jl
    title: "Friedman-cli src/output/confint_views.jl"
---

Univariate volatility modeling in `src/pillars/timeseries_vol_nonlinear.jl` progresses from baseline short-memory conditional variance to asymmetric leverage, unit/fractional persistence, mixed-frequency macro drivers, and Bayesian latent log-volatility.[^src-ts-vn] `estimate.timeseries.arch` and `estimate.timeseries.garch` cover symmetric clustering (`normal`, `student_t`, or `ged` innovations on `garch`, `egarch`, and `gjr-garch`); `egarch` enforces positivity via log-variance without inequality constraints, `gjr-garch` adds a threshold indicator for negative return shocks, and `aparch` nests both standard-deviation and variance specifications with optional fixed `--fix-delta` power and `--fix-gamma` leverage parameters.[^src-ts-vn]

When variance shocks die out very slowly, choose `igarch` (exact unit persistence), `cgarch` (Engle-Lee permanent-transitory two-component variance), `figarch` (long-memory fractional differencing `d` via truncated lag `--trunc-lag`), or `fiegarch` (combining fractional memory with exponential asymmetry); both `figarch` and `fiegarch` use Gaussian QMLE (`--dist normal`).[^src-ts-vn] To link high-frequency returns to low-frequency macroeconomic fundamentals, `estimate.timeseries.garch-midas` requires `--freq-ratio` (`m`): supplying `--data-lf` (and optional `--col-lf`) defaults `--rv` to `macro`, while omitting `--data-lf` defaults `--rv` to `realized` volatility over `--span fixed|rolling`.[^src-ts-vn] For parameter-driven latent volatility, `estimate.timeseries.sv` runs Bayesian Gibbs sampling with `--n-draws` (default `2000`), `--burnin` (default `1000`), `normal` or `student_t` errors, optional `--leverage` correlation, and posterior `--quantiles` (default `[0.16, 0.5, 0.84]`).[^src-ts-vn]

All eleven operations emit persistable, plottable `.jld2` handles (`produces_handle = true`, `supports_plot = true`) and preserve `TimeSeriesData` date indices.[^src-ts-vn][^doc-recipes] In `frdc v2.1.2`, `_views_for_vol_model` in `src/output/model_views.jl` emits `result` plus a `fit` JSON view populated from whichever metadata fields exist on each `AbstractVolatilityModel` (`model`, `dist`, `leverage`, `n_samples`, `loglik`, `aic`, `bic`, `nobs`, `converged`, `iterations`).[^src-model-views] Because `MEM.report(io, ::AbstractVolatilityModel)` takes no `conf_level` keyword, `_report_supports_conf_level` returns `false`, so JSON retains native `0.68` (`DEFAULT_CI_MACRO`) intervals matching `frdc report` (override via `--conf-level`).[^src-confint-views] Use global leading `--seed` before `estimate timeseries sv` for reproducible MCMC draws, move to [multivariate GARCH and regime models](mgarch-nonlinear.md) when modeling co-moving covariance matrices across multiple assets, and run [diagnostic tests](../teststat/diagnostics.md) (such as ARCH-LM) to verify squared-standardized-residual whiteness.

# Operations and options

| Operation | CLI invocation | Options (`--kebab-case`, type, default, choices/bounds) | Upstream / Handle & Plot |
|---|---|---|---|
| [estimate.timeseries.arch](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries arch` | `--data` (`string`, req); `--col` (`string`, opt); `--arch-order` (`int`, default `1`, `>=0`); `--method` (`symbol`, default `mle`, `mle`); `--max-iter` (`int`, default `500`, `>=1`) | `estimate_arch`; alias `arch`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.garch](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries garch` | `--data` (`string`, req); `--col` (`string`, opt); `--garch-order` (`int`, default `1`, `>=0`); `--arch-order` (`int`, default `1`, `>=0`); `--method` (`symbol`, default `mle`, `mle`); `--dist` (`symbol`, default `normal`, `normal\|student_t\|ged`); `--max-iter` (`int`, default `1000`, `>=1`) | `estimate_garch`; aliases `garch`, `bollerslev`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.egarch](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries egarch` | `--data` (`string`, req); `--col` (`string`, opt); `--garch-order` (`int`, default `1`, `>=0`); `--arch-order` (`int`, default `1`, `>=0`); `--method` (`symbol`, default `mle`, `mle`); `--dist` (`symbol`, default `normal`, `normal\|student_t\|ged`); `--max-iter` (`int`, default `1000`, `>=1`) | `estimate_egarch`; alias `egarch`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.gjr-garch](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries gjr-garch` | `--data` (`string`, req); `--col` (`string`, opt); `--garch-order` (`int`, default `1`, `>=0`); `--arch-order` (`int`, default `1`, `>=0`); `--method` (`symbol`, default `mle`, `mle`); `--dist` (`symbol`, default `normal`, `normal\|student_t\|ged`); `--max-iter` (`int`, default `1000`, `>=1`) | `estimate_gjr_garch`; alias `gjr garch`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.aparch](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries aparch` | `--data` (`string`, req); `--col` (`string`, opt); `--garch-order` (`int`, default `1`, `>=0`); `--arch-order` (`int`, default `1`, `>=0`); `--fix-delta` (`float`, opt); `--fix-gamma` (`float`, opt); `--method` (`symbol`, default `mle`, `mle`); `--max-iter` (`int`, default `1500`, `>=1`) | `estimate_aparch`; alias `aparch`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.igarch](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries igarch` | `--data` (`string`, req); `--col` (`string`, opt); `--garch-order` (`int`, default `1`, `>=0`); `--arch-order` (`int`, default `1`, `>=0`); `--method` (`symbol`, default `mle`, `mle`); `--max-iter` (`int`, default `1000`, `>=1`) | `estimate_igarch`; alias `igarch`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.cgarch](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries cgarch` | `--data` (`string`, req); `--col` (`string`, opt); `--method` (`symbol`, default `mle`, `mle`); `--max-iter` (`int`, default `1000`, `>=1`) | `estimate_cgarch`; alias `cgarch`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.figarch](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries figarch` | `--data` (`string`, req); `--col` (`string`, opt); `--garch-order` (`int`, default `1`, `>=0`); `--arch-order` (`int`, default `1`, `>=0`); `--d0` (`float`, default `0.4`); `--trunc-lag` (`int`, default `1000`, `>=1`); `--dist` (`symbol`, default `normal`, `normal`); `--max-iter` (`int`, default `1000`, `>=1`) | `estimate_figarch`; alias `figarch`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.fiegarch](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries fiegarch` | `--data` (`string`, req); `--col` (`string`, opt); `--garch-order` (`int`, default `1`, `>=0`); `--arch-order` (`int`, default `1`, `>=0`); `--d0` (`float`, default `0.4`); `--trunc-lag` (`int`, default `1000`, `>=1`); `--dist` (`symbol`, default `normal`, `normal`); `--max-iter` (`int`, default `1000`, `>=1`) | `estimate_fiegarch`; alias `fiegarch`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.garch-midas](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries garch-midas` | `--data` (`string`, req); `--col` (`string`, opt); `--data-lf` (`string`, opt); `--col-lf` (`string`, opt); `--midas-lags` (`int`, default `12`, `>=1`); `--freq-ratio` (`int`, req, `>=1`); `--rv` (`symbol`, opt, `macro\|realized`); `--span` (`symbol`, default `fixed`, `fixed\|rolling`); `--max-iter` (`int`, default `1000`, `>=1`) | `estimate_garch_midas`; alias `garch midas`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.sv](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_vol_nonlinear.jl) | `frdc estimate timeseries sv` | `--data` (`string`, req); `--col` (`string`, opt); `--n-draws` (`int`, default `2000`, `>=1`); `--burnin` (`int`, default `1000`, `>=0`); `--dist` (`symbol`, default `normal`, `normal\|student_t`); `--leverage` (`bool`, default `false`); `--quantiles` (`array_float`, default `[0.16, 0.5, 0.84]`) | `estimate_sv`; aliases `sv`, `stochastic volatility`; `in=false`, `out=true`, `plot=true` |

# Examples

```bash
# Simulate returns and fit GARCH(1,1) Student-t, GJR-GARCH, and FIGARCH
frdc --seed 7 data simulate --dgp garch_family --n-obs 500 --save garch_data.jld2
frdc estimate timeseries garch --data garch_data.jld2 --garch-order 1 --arch-order 1 --dist student_t --save garch_t.jld2
frdc estimate timeseries gjr-garch --data garch_data.jld2 --dist ged --save gjr.jld2
frdc estimate timeseries figarch --data garch_data.jld2 --d0 0.4 --trunc-lag 500 --save figarch.jld2

# Mixed-frequency realized-volatility GARCH-MIDAS (no --data-lf => rv=realized)
frdc estimate timeseries garch-midas --data garch_data.jld2 --freq-ratio 20 --midas-lags 6 --span fixed --save gmidas.jld2

# Bayesian Stochastic Volatility with leverage and Student-t errors (leading --seed)
frdc --seed 42 estimate timeseries sv --data garch_data.jld2 --n-draws 2000 --burnin 1000 --dist student_t --leverage --save sv.jld2
```

# See also

* [Multivariate GARCH (CCC, DCC, BEKK) and Threshold or Markov-Switching Regimes](mgarch-nonlinear.md) - joint covariance dynamics and discrete/smooth regime switching.
* [ARDL, NARDL, Mixed-Frequency MIDAS, and Cointegrating Regressions](ardl-midas.md) - conditional-mean MIDAS regressions sharing the mixed-frequency framework.
* [Diagnostic Tests](../teststat/diagnostics.md) - ARCH-LM and residual normality/serial-correlation tests.
* [Statistical SVAR Identification](../multivariate/svar-statistical.md) - GARCH and stochastic-volatility shock identification in multivariate VARs.
* [Forecasting and Innovation Accounting](../multivariate/innovation-forecast.md) - multi-step conditional variance forecasting from saved handles.

[^src-ts-vn]: Friedman-cli src/pillars/timeseries_vol_nonlinear.jl
[^doc-recipes]: Friedman-cli Canonical Agent Recipes
[^src-model-views]: Friedman-cli src/output/model_views.jl
[^src-confint-views]: Friedman-cli src/output/confint_views.jl
