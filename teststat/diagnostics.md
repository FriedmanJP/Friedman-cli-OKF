---
type: Feature
title: "Serial-Correlation, ARCH/GARCH, Heteroskedasticity, Normality, and Functional-Form Diagnostics"
description: "Serial-correlation portmanteau and LM tests, Engle ARCH-LM, McLeod-Li and sign-bias volatility tests, White/Breusch-Pagan/Glejser/Harvey heteroskedasticity tests, Jarque-Bera/Doornik-Hansen/Mardia/Henze-Zirkler normality tests, Ramsey RESET, BDS, and Poisson overdispersion diagnostics."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl
tags: [teststat, diagnostics, serial-correlation, arch-lm, heteroskedasticity, normality, reset, bds, dispersion, residuals]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:10Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:22Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:45:34Z", method: "machine-confirmed" }
sources:
  - id: src-teststat-pd
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl
    title: "Friedman-cli src/pillars/teststat_panel_diag.jl"
  - id: src-v220-ts
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/v220_ts_teststat.jl
    title: "Friedman-cli src/pillars/v220_ts_teststat.jl"
  - id: src-test-meta
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/test_meta.jl
    title: "Friedman-cli src/output/test_meta.jl"
  - id: test-contracts-ts
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/test/contracts/test_contracts_teststat_full.jl
    title: "Friedman-cli teststat contract test suite"
---

The 20 residual and model-adequacy diagnostics in `src/pillars/teststat_panel_diag.jl` partition into five families: serial correlation (`test.ljung-box`, `test.box-pierce`, `test.durbin-watson`, `test.breusch-godfrey`, `test.bartlett-white-noise`), conditional heteroskedasticity and asymmetry (`test.arch-lm`, `test.ljung-box-squared`, `test.sign-bias`), cross-sectional/regression heteroskedasticity (`test.white`, `test.breusch-pagan`, `test.glejser`, `test.harvey`), univariate/multivariate normality (`test.jarque-bera`, `test.doornik-hansen`, `test.mardia`, `test.henze-zirkler`, `test.normality-summary`), and functional-form/nonlinear/count checks (`test.reset`, `test.bds`, `test.dispersion`).[^src-teststat-pd] Missing-data and multiple-imputation hypothesis tests registered in `src/pillars/v220_ts_teststat.jl` (`test.mcar` and `test.wald-mi`) are documented under [Missing Data and Multiple Imputation](../data/missing.md).[^src-v220-ts]

Pay close attention to dual-mode input contracts so calls avoid `usage/missing-required` or `data/wrong-kind` errors. Serial, volatility, and BDS ops accept either `--handle` (passing `AbstractVolatilityModel` or `AbstractARIMAModel` directly to `test.arch-lm`, `test.ljung-box-squared`, `test.sign-bias`, and `test.bds`, or extracting residuals from `RegModel`/`VARModel` handles) or raw `--data` with optional `--col`.[^src-teststat-pd][^test-contracts-ts] Regression diagnostics (`test.breusch-godfrey`, `test.breusch-pagan`, `test.white`, `test.glejser`, `test.harvey`) accept a `RegModel` `--handle` directly; when given raw `--data`, they **require** `--resid-col` (plus optional `--indepvars`, defaulting to remaining columns).[^src-teststat-pd][^test-contracts-ts] Normality ops accept a `VARModel` handle, any residual-exposing handle, or raw `--data` (optionally `--cols`), while `test.reset` (`RegModel`) and `test.dispersion` (`PoissonModel`) are handle-only.[^src-teststat-pd]

All 20 ops in this concept set `produces_handle = true`; 18 ops set `supports_plot = true` (`H, O, P`, including `test.bartlett-white-noise`, `test.normality-summary`, and `test.sign-bias`), while only `test.arch-lm` and `test.ljung-box-squared` set `supports_plot = false` (`H, O`).[^src-teststat-pd] (`MacroEconometricModels` `v2.2.2` also adds `plot_result(::FisherTestResult)`, though `test.fisher` is not registered as a separate `frdc` op.) In `frdc v2.1.2`, envelopes attach structured `meta.test_metadata` (`h0`, `h1`, `cv_method`, `pvalue_method`, `tail`, `reference`, and test-specific fields) via `extract_test_metadata` across `LjungBoxResult`, `BoxPierceResult`, `DurbinWatsonResult`, `NormalityTestResult`, `NormalityTestSuite` (`test = "normality_summary"` with `tests[]`), `RegDiagnosticResult`, `BDSResult`, `DispersionTest`, `SignBiasTestResult`, `BartlettWhiteNoiseResult`, and upstream `EDFTestResult`.[^src-test-meta] On `test.ljung-box` and `test.box-pierce`, `--lags 0` selects lag length automatically and `--fitdf` adjusts chi-squared degrees of freedom for estimated ARMA parameters; on `test.breusch-pagan`, `--studentized true` runs the Koenker variant by default and `--het-regressors` swaps in an auxiliary variance matrix.[^src-teststat-pd]

# Operations and options

All ops below accept `--kebab-case` flags only; raw-data residual diagnostics require `--resid-col` whenever `--handle` is omitted. For `test.mcar` and `test.wald-mi`, see [Missing Data and Multiple Imputation](../data/missing.md).

| CLI invocation | Op ID | Flags, defaults, choices & bounds | Role |
|---|---|---|---|
| `frdc test arch-lm` | [test.arch-lm](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path); `--col` (str); `--handle` (handle: vol/ARIMA/residual model); `--lags` (int, default `5`, `>= 1`) | H, O |
| `frdc test bartlett-white-noise` | [test.bartlett-white-noise](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path); `--col` (str); `--handle` (handle: residual model) | H, O, P |
| `frdc test bds` | [test.bds](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path); `--col` (str); `--handle` (handle: vol/ARIMA/residual model); `--embed-dims` (array_int, default `[2,3,4,5,6]`); `--eps-frac` (array_float, default `[0.7]`); `--n-boot` (int, default `0`, `>= 0`). Forwards `rng`. | H, O, P |
| `frdc test box-pierce` | [test.box-pierce](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path); `--col` (str); `--handle` (handle: residual model); `--lags` (int, default `0`, `>= 0`, `0`=auto); `--fitdf` (int, default `0`, `>= 0`) | H, O, P |
| `frdc test breusch-godfrey` | [test.breusch-godfrey](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle: `RegModel`); `--data` (path); `--resid-col` (str, req with `--data`); `--indepvars` (array_string); `--lags` (int, default `1`, `>= 1`) | H, O, P |
| `frdc test breusch-pagan` | [test.breusch-pagan](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle: `RegModel`); `--data` (path); `--resid-col` (str, req with `--data`); `--indepvars` (array_string); `--studentized` (bool, default `true`); `--het-regressors` (path) | H, O, P |
| `frdc test dispersion` | [test.dispersion](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: `PoissonModel`) | H, O, P |
| `frdc test doornik-hansen` | [test.doornik-hansen](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle: `VARModel` or residual model); `--data` (path); `--cols` (array_string) | H, O, P |
| `frdc test durbin-watson` | [test.durbin-watson](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path); `--col` (str); `--handle` (handle: residual model) | H, O, P |
| `frdc test glejser` | [test.glejser](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle: `RegModel`); `--data` (path); `--resid-col` (str, req with `--data`); `--indepvars` (array_string) | H, O, P |
| `frdc test harvey` | [test.harvey](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle: `RegModel`); `--data` (path); `--resid-col` (str, req with `--data`); `--indepvars` (array_string) | H, O, P |
| `frdc test henze-zirkler` | [test.henze-zirkler](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle: `VARModel` or residual model); `--data` (path); `--cols` (array_string) | H, O, P |
| `frdc test jarque-bera` | [test.jarque-bera](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle: `VARModel` or residual model); `--data` (path); `--cols` (array_string); `--method` (`multivariate\|component`, default `multivariate`) | H, O, P |
| `frdc test ljung-box` | [test.ljung-box](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path); `--col` (str); `--handle` (handle: residual model); `--lags` (int, default `0`, `>= 0`, `0`=auto); `--fitdf` (int, default `0`, `>= 0`) | H, O, P |
| `frdc test ljung-box-squared` | [test.ljung-box-squared](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path); `--col` (str); `--handle` (handle: vol/ARIMA/residual model); `--lags` (int, default `10`, `>= 1`) | H, O |
| `frdc test mardia` | [test.mardia](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle: `VARModel` or residual model); `--data` (path); `--cols` (array_string); `--type` (`both\|skewness\|kurtosis`, default `both`) | H, O, P |
| `frdc test normality-summary` | [test.normality-summary](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle: `VARModel` or residual model); `--data` (path); `--cols` (array_string) | H, O, P |
| `frdc test reset` | [test.reset](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: `RegModel`); `--powers` (array_int, default `[2,3,4]`) | H, O, P |
| `frdc test sign-bias` | [test.sign-bias](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path); `--col` (str); `--handle` (handle: vol/ARIMA/residual model) | H, O, P |
| `frdc test white` | [test.white](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle: `RegModel`); `--data` (path); `--resid-col` (str, req with `--data`); `--indepvars` (array_string); `--cross-terms` (bool, default `true`) | H, O, P |

# Examples

```bash
# Regression residual serial-correlation, heteroskedasticity, and RESET diagnostics
frdc estimate regression reg --data :stackloss --depvar stack.loss --cov-type hc1 --save ols_sl.jld2
frdc test breusch-godfrey --handle ols_sl.jld2 --lags 2
frdc test breusch-pagan --handle ols_sl.jld2 --studentized
frdc test white --handle ols_sl.jld2 --cross-terms
frdc test glejser --handle ols_sl.jld2
frdc test harvey --handle ols_sl.jld2
frdc test reset --handle ols_sl.jld2 --powers 2,3

# Serial, ARCH, asymmetry, spectral white-noise, and BDS checks on Nile series or GARCH handle
frdc test ljung-box --data :nile --lags 10
frdc test ljung-box-squared --data :nile --lags 10
frdc test arch-lm --data :nile --lags 5
frdc test sign-bias --data :nile
frdc test bartlett-white-noise --data :nile
frdc --seed 20260423 test bds --data :nile --embed-dims 2,3 --n-boot 99

# Multivariate normality battery on a fitted Danish VAR handle
frdc estimate multivariate var --data :denmark --cols LRM,LRY,IBO,IDE --lags 2 --save dk_var.jld2
frdc test jarque-bera --handle dk_var.jld2 --method multivariate
frdc test doornik-hansen --handle dk_var.jld2
frdc test mardia --handle dk_var.jld2 --type both
frdc test henze-zirkler --handle dk_var.jld2
frdc test normality-summary --handle dk_var.jld2
```

# See also

* [Missing Data and Multiple Imputation](../data/missing.md) - `test.mcar` (Little's EM MCAR test) and `test.wald-mi` (pooled Rubin D1 Wald test).
* [Nonparametric Regression and Diagnostics](../regression/nonparametric-diagnostics.md) - leverage, Cook's distance, and influence complements to residual tests.
* [Volatility Models](../timeseries/volatility.md) - GARCH/EGARCH/GJR-GARCH estimation guided by `test.arch-lm` and `test.sign-bias`.
* [Discrete-Choice and Count Models](../regression/discrete-count.md) - `estimate.regression.poisson` feeding `test.dispersion`.

[^src-teststat-pd]: Friedman-cli src/pillars/teststat_panel_diag.jl
[^src-v220-ts]: Friedman-cli src/pillars/v220_ts_teststat.jl
[^src-test-meta]: Friedman-cli src/output/test_meta.jl
[^test-contracts-ts]: Friedman-cli teststat contract test suite
