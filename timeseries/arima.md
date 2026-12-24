---
type: Feature
title: "AR, MA, ARMA, ARIMA, SARIMA, and Fractional ARFIMA Models"
description: "Univariate linear Box-Jenkins AR, MA, ARMA, integrated ARIMA, seasonal SARIMA, long-memory fractionally integrated ARFIMA, and automatic order-selection operations in Friedman-cli."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/timeseries_estimate.jl
tags: [arima, sarima, arfima, ar, ma, arma, order-selection, univariate, time-series]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:20:00Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:46:56Z" }
sources:
  - id: src-ts-est
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/timeseries_estimate.jl
    title: "Friedman-cli src/pillars/timeseries_estimate.jl"
  - id: src-ts-fs
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/timeseries_filter_spectral.jl
    title: "Friedman-cli src/pillars/timeseries_filter_spectral.jl"
  - id: doc-recipes
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/docs/src/recipes.md
    title: "Friedman-cli Canonical Agent Recipes"
---

The univariate Box-Jenkins family in `Friedman-cli` covers stationary autoregressions (`estimate.timeseries.ar`), moving averages (`estimate.timeseries.ma`), mixed `ARMA(p, q)` (`estimate.timeseries.arma`), integrated `ARIMA(p, d, q)` (`estimate.timeseries.arima`), multiplicative seasonal `SARIMA(p, d, q)(P, D, Q)_s` (`estimate.timeseries.sarima`), and fractionally integrated long-memory `ARFIMA(p, d, q)` (`estimate.timeseries.arfima`).[^src-ts-est] Use `ols` or `mle` for pure `AR(p)`, and `css`, `mle`, or `css_mle` (conditional sum-of-squares warm start followed by exact Gaussian maximum likelihood) for models containing MA roots; for slowly decaying autocorrelations typical of realized volatility or persistent inflation where integer differencing `d = 1` over-differences, prefer `arfima` with `--trunc-lag` governing the `MA(infinity)` autocovariance approximation for exact MLE.[^src-ts-est]

Order selection separates estimation-free grid screening from automated end-to-end fitting. `select.arima-order` evaluates `(p, q)` combinations up to `--max-p` and `--max-q` at a fixed `--diff-order` (`0` for stationary `ARMA`) by `aic` or `bic` (`src/pillars/timeseries_filter_spectral.jl`), while `estimate.timeseries.auto-arima` automates unit-root differencing up to `--max-d` using Hyndman-Khandakar stepwise search (`--stepwise`, or exhaustive grid with `--no-stepwise`) and `estimate.timeseries.auto-sarima` adds seasonal orders `(P, D, Q)_s` at `--period` (`12` monthly, `4` quarterly).[^src-ts-est][^src-ts-fs] Before fixing `d`, pair these tools with formal [unit-root tests](../teststat/unit-root.md) and sample [ACF/PACF inspection](spectral.md); for calendar-adjusted seasonal series, compare `sarima` against [X-13ARIMA-SEATS](filters.md).

All nine operations return persistable `.jld2` handles (`produces_handle = true`) with plotting enabled (`supports_plot = true`) and accept univariate inputs via `--data` (CSV/TSV/JSON/JLD2, colon-prefixed `:example`, `$node`, or inline JSON array) plus optional `--col` (defaulting to the first numeric column).[^src-ts-est][^doc-recipes] Downstream residual whiteness checks live in [diagnostic tests](../teststat/diagnostics.md), multi-step forecasting and reporting integrate via [innovation accounting and forecasting](../multivariate/innovation-forecast.md) and [reporting and plotting](../infrastructure/reporting-plotting.md), and saved handles work directly with [handle inspection and reproducibility](../infrastructure/handles-reproducibility.md).

# Operations and options

| Operation | CLI invocation | Options (`--kebab-case`, type, default, choices/bounds) | Upstream / Handle & Plot |
|---|---|---|---|
| [estimate.timeseries.ar](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries ar` | `--data` (`string`, req); `--col` (`string`, opt); `--ar-order` (`int`, default `1`, `>=0`); `--method` (`symbol`, default `ols`, `ols\|mle`); `--include-intercept` (`bool`, default `true`); `--max-iter` (`int`, default `500`, `>=1`) | `estimate_ar`; alias `ar`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.ma](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries ma` | `--data` (`string`, req); `--col` (`string`, opt); `--ma-order` (`int`, default `1`, `>=0`); `--method` (`symbol`, default `css_mle`, `css\|mle\|css_mle`); `--include-intercept` (`bool`, default `true`); `--max-iter` (`int`, default `500`, `>=1`) | `estimate_ma`; alias `ma`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.arma](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries arma` | `--data` (`string`, req); `--col` (`string`, opt); `--ar-order` (`int`, default `1`, `>=0`); `--ma-order` (`int`, default `1`, `>=0`); `--method` (`symbol`, default `css_mle`, `css\|mle\|css_mle`); `--include-intercept` (`bool`, default `true`); `--max-iter` (`int`, default `500`, `>=1`) | `estimate_arma`; alias `arma`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.arima](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries arima` | `--data` (`string`, req); `--col` (`string`, opt); `--ar-order` (`int`, default `1`, `>=0`); `--diff-order` (`int`, default `1`, `>=0`); `--ma-order` (`int`, default `0`, `>=0`); `--method` (`symbol`, default `css_mle`, `css\|mle\|css_mle`); `--include-intercept` (`bool`, default `true`); `--max-iter` (`int`, default `500`, `>=1`) | `estimate_arima`; aliases `arima`, `box jenkins`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.sarima](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries sarima` | `--data` (`string`, req); `--col` (`string`, opt); `--ar-order` (`int`, default `1`, `>=0`); `--diff-order` (`int`, default `0`, `>=0`); `--ma-order` (`int`, default `0`, `>=0`); `--seasonal-ar` (`int`, default `0`, `>=0`); `--seasonal-diff` (`int`, default `1`, `>=0`); `--seasonal-ma` (`int`, default `0`, `>=0`); `--period` (`int`, default `12`, `>=1`); `--method` (`symbol`, default `css_mle`, `css\|mle\|css_mle`); `--include-intercept` (`bool`, default `true`); `--max-iter` (`int`, default `500`, `>=1`) | `estimate_sarima`; alias `sarima`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.arfima](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries arfima` | `--data` (`string`, req); `--col` (`string`, opt); `--ar-order` (`int`, default `0`, `>=0`); `--ma-order` (`int`, default `0`, `>=0`); `--method` (`symbol`, default `css`, `css\|mle`); `--d0` (`float`, opt); `--trunc-lag` (`int`, default `200`, `>=1`); `--max-iter` (`int`, default `500`, `>=1`) | `estimate_arfima`; aliases `arfima`, `long memory`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.auto-arima](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries auto-arima` | `--data` (`string`, req); `--col` (`string`, opt); `--max-p` (`int`, default `5`, `>=0`); `--max-q` (`int`, default `5`, `>=0`); `--max-d` (`int`, default `2`, `>=0`); `--criterion` (`symbol`, default `bic`, `aic\|bic`); `--method` (`symbol`, default `css_mle`, `css\|mle\|css_mle`); `--include-intercept` (`bool`, default `true`); `--stepwise` (`bool`, default `true`) | `auto_arima`; alias `auto arima`; `in=false`, `out=true`, `plot=true` |
| [estimate.timeseries.auto-sarima](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/timeseries_estimate.jl) | `frdc estimate timeseries auto-sarima` | `--data` (`string`, req); `--col` (`string`, opt); `--period` (`int`, default `12`, `>=1`); `--diff-order` (`int`, opt, `>=0`); `--seasonal-diff` (`int`, opt, `>=0`); `--max-p` (`int`, default `2`, `>=0`); `--max-q` (`int`, default `2`, `>=0`); `--max-seasonal-p` (`int`, default `1`, `>=0`); `--max-seasonal-q` (`int`, default `1`, `>=0`); `--criterion` (`symbol`, default `aic`, `aic\|bic`); `--method` (`symbol`, default `css_mle`, `css\|mle\|css_mle`); `--include-intercept` (`bool`, default `true`) | `auto_sarima`; aliases `auto sarima`, `seasonal auto arima`; `in=false`, `out=true`, `plot=true` |
| [select.arima-order](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/timeseries_filter_spectral.jl) | `frdc select arima-order` | `--data` (`string`, req); `--col` (`string`, opt); `--max-p` (`int`, default `3`, `>=0`); `--max-q` (`int`, default `3`, `>=0`); `--diff-order` (`int`, default `0`, `>=0`); `--criterion` (`symbol`, default `bic`, `aic\|bic`); `--method` (`symbol`, default `css_mle`, `css\|mle\|css_mle`); `--include-intercept` (`bool`, default `true`) | `select_arima_order`; aliases `arima order`, `select arima order`; `in=false`, `out=true`, `plot=true` |

# Examples

```bash
# Fit ARIMA(1,1,1) to the Nile flow series and forecast 8 steps ahead
frdc estimate timeseries arima --data :nile --ar-order 1 --diff-order 1 --ma-order 1 --method css_mle --save nile_arima.jld2
frdc forecast run --handle nile_arima.jld2 --horizons 8

# Select ARMA/ARIMA orders by BIC and run stepwise auto-ARIMA
frdc select arima-order --data :gnp_hamilton --max-p 3 --max-q 3 --diff-order 0 --criterion bic
frdc estimate timeseries auto-arima --data :nile --max-p 4 --max-q 4 --max-d 2 --criterion bic --save nile_auto.jld2

# Seasonal SARIMA and auto-SARIMA on monthly US NSA retail/housing data
frdc estimate timeseries auto-sarima --data :us_nsa --period 12 --criterion aic --save nsa_sarima.jld2

# Long-memory ARFIMA(1,d,0) via exact MLE truncation lag
frdc estimate timeseries arfima --data :nile --ar-order 1 --ma-order 0 --method mle --trunc-lag 200 --save nile_arfima.jld2
```

# See also

* [Autocorrelation, Spectral Density, Cross-Spectra, Coherence, and Transfer Functions](spectral.md) - ACF/PACF diagnostics for tentative `p` and `q` identification.
* [Trend-Cycle Decomposition Filters and X-13ARIMA-SEATS Seasonal Adjustment](filters.md) - seasonal adjustment and permanent-transitory decompositions.
* [Unit Root and Stationarity Tests](../teststat/unit-root.md) - formal `I(0)`/`I(1)` checks before choosing `--diff-order`.
* [Diagnostic Tests](../teststat/diagnostics.md) - residual autocorrelation, heteroskedasticity, and normality checks.
* [Forecasting and Innovation Accounting](../multivariate/innovation-forecast.md) - multi-step forecasting on saved univariate model handles.

[^src-ts-est]: Friedman-cli src/pillars/timeseries_estimate.jl
[^src-ts-fs]: Friedman-cli src/pillars/timeseries_filter_spectral.jl
[^doc-recipes]: Friedman-cli Canonical Agent Recipes
