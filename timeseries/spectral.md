---
type: Feature
title: "Autocorrelation, Spectral Density, Cross-Spectra, Coherence, and Transfer Functions"
description: "Time- and frequency-domain diagnostics covering sample ACF, PACF, CCF, periodograms, Welch/smoothed/Burg AR spectral densities, cross-spectra, squared coherence, band power, and filter transfer functions."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/timeseries_filter_spectral.jl
tags: [spectral, acf, pacf, ccf, periodogram, welch, coherence, band-power, transfer-function]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:05:00Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:46:56Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
sources:
  - id: src-ts-fs
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/timeseries_filter_spectral.jl
    title: "Friedman-cli src/pillars/timeseries_filter_spectral.jl"
  - id: mem-spectral-est
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/5581f91e/src/timeseries/spectral/estimation.jl
    title: "MacroEconometricModels.jl src/timeseries/spectral/estimation.jl"
  - id: mem-spectral-filt
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/5581f91e/src/timeseries/spectral/filtering.jl
    title: "MacroEconometricModels.jl src/timeseries/spectral/filtering.jl"
  - id: doc-contract
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/docs/src/agent-contract.md
    title: "Friedman-cli Agent Contract"
---

Time-domain correlation summaries (`spectral.acf`, `spectral.pacf`, `spectral.ccf`) and frequency-domain estimators (`spectral.periodogram`, `spectral.density`, `spectral.cross`, `spectral.coherence`, `spectral.band-power`, `spectral.transfer`) share `src/pillars/timeseries_filter_spectral.jl`.[^src-ts-fs] Per the `Friedman-cli` confidence-interval contract, the five spectral/correlation ops that expose `--conf-level` (`acf`, `pacf`, `ccf`, `periodogram`, `density`) all default to **`0.68`** (one-standard-error macro/spectral CI convention; override explicitly with `--conf-level 0.95` for conventional 5% white-noise or chi-squared intervals).[^doc-contract]

`spectral.density` switches internal defaults by estimator: `welch` defaults to `window=hann`, `segment_length=0` (auto: `clamp(round(Int, 2 * n^(2/3)), min(16, n), max(min(16, n), n ÷ 2))`, matching `spectral.cross`), and `overlap=0.5`; `smoothed` defaults to `window=rectangular` and Daniell `bandwidth=0` (auto); and parametric Burg `ar` defaults to `ar_order=0` (AIC-selected) and `n_freq=256`.[^src-ts-fs][^mem-spectral-est] Bivariate ops (`ccf`, `cross`, `coherence`) read either two columns from `--data` or separate sources via `--data` plus `--data-y` (selecting `--col-x` and `--col-y`). Note the two non-handle outputs and handle-only consumer: `spectral.coherence` returns a tabular `(freq, coherence)` result (`produces_handle = false`, `supports_plot = false`), and `spectral.band-power` consumes a saved `SpectralDensityResult` handle from `spectral.density` or `spectral.periodogram` and returns scalar `(band_power, f_low, f_high)` (`accepts_handle = true`, `produces_handle = false`, `supports_plot = false`).[^src-ts-fs]

`spectral.transfer` takes no input series—it computes analytical gain and phase curves over `[0, pi]` for `--filter hp|baxter_king|hamilton`, matching the decompositions in [trend-cycle filters](filters.md); under `MacroEconometricModels` `v2.2.2`, Baxter-King relaxes the minimum oscillation period to `--pl >= 2` (with `--pu > --pl`, previously `> 2`).[^src-ts-fs][^mem-spectral-filt] For frequency-domain white-noise and long-memory diagnostics beyond visual bands, `test.bartlett-white-noise` lives in [diagnostic tests](../teststat/diagnostics.md) and `test.gph`/`test.local-whittle` live in [unit-root tests](../teststat/unit-root.md), all carrying `supports_plot = true` (`P`) in `frdc` v2.1.1 (while `FisherTestResult` also gained a `plot_result` dispatch in `MacroEconometricModels` `v2.2.2`, `test.fisher` is not registered as a separate `frdc` op). Combine these tools with [ARIMA order selection](arima.md).

# Operations and options

| Operation | CLI invocation | Options (`--kebab-case`, type, default, choices/bounds) | Upstream / Handle & Plot |
|---|---|---|---|
| [spectral.acf](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/timeseries_filter_spectral.jl) | `frdc spectral acf` | `--data` (`string`, req); `--col` (`string`, opt); `--lags` (`int`, default `0`, `>=0`, `0` = auto); `--conf-level` (`float`, default `0.68`, `>0,<1`) | `acf`; aliases `acf`, `autocorrelation function`; `in=false`, `out=true`, `plot=true` |
| [spectral.pacf](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/timeseries_filter_spectral.jl) | `frdc spectral pacf` | `--data` (`string`, req); `--col` (`string`, opt); `--lags` (`int`, default `0`, `>=0`, `0` = auto); `--method` (`symbol`, default `levinson`, `levinson\|ols`); `--conf-level` (`float`, default `0.68`, `>0,<1`) | `pacf`; aliases `pacf`, `partial autocorrelation`; `in=false`, `out=true`, `plot=true` |
| [spectral.ccf](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/timeseries_filter_spectral.jl) | `frdc spectral ccf` | `--data` (`string`, req); `--data-y` (`string`, opt); `--col-x` (`string`, opt); `--col-y` (`string`, opt); `--lags` (`int`, default `0`, `>=0`, `0` = auto); `--conf-level` (`float`, default `0.68`, `>0,<1`) | `ccf`; aliases `ccf`, `cross correlation`; `in=false`, `out=true`, `plot=true` |
| [spectral.periodogram](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/timeseries_filter_spectral.jl) | `frdc spectral periodogram` | `--data` (`string`, req); `--col` (`string`, opt); `--window` (`symbol`, default `rectangular`, `rectangular\|bartlett\|hann\|hanning\|hamming\|blackman\|tukey\|flat_top`); `--conf-level` (`float`, default `0.68`, `>0,<1`) | `periodogram`; alias `periodogram`; `in=false`, `out=true`, `plot=true` |
| [spectral.density](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/timeseries_filter_spectral.jl) | `frdc spectral density` | `--data` (`string`, req); `--col` (`string`, opt); `--method` (`symbol`, default `welch`, `welch\|smoothed\|ar`); `--window` (`symbol`, opt, `rectangular\|bartlett\|hann\|hanning\|hamming\|blackman\|tukey\|flat_top`); `--conf-level` (`float`, default `0.68`, `>0,<1`); `--segment-length` (`int`, opt, `>=0`); `--overlap` (`float`, opt, `>=0,<1`); `--bandwidth` (`int`, opt, `>=0`); `--ar-order` (`int`, opt, `>=0`); `--n-freq` (`int`, opt, `>=1`) | `spectral_density`; aliases `spectral density`, `power spectrum`, `welch spectrum`; `in=false`, `out=true`, `plot=true` |
| [spectral.cross](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/timeseries_filter_spectral.jl) | `frdc spectral cross` | `--data` (`string`, req); `--data-y` (`string`, opt); `--col-x` (`string`, opt); `--col-y` (`string`, opt); `--window` (`symbol`, default `hann`, `rectangular\|bartlett\|hann\|hanning\|hamming\|blackman\|tukey\|flat_top`); `--segment-length` (`int`, default `0`, `>=0`); `--overlap` (`float`, default `0.5`, `>=0,<1`) | `cross_spectrum`; aliases `cross spectrum`, `cross spectral density`; `in=false`, `out=true`, `plot=true` |
| [spectral.coherence](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/timeseries_filter_spectral.jl) | `frdc spectral coherence` | `--data` (`string`, req); `--data-y` (`string`, opt); `--col-x` (`string`, opt); `--col-y` (`string`, opt); `--window` (`symbol`, default `hann`, `rectangular\|bartlett\|hann\|hanning\|hamming\|blackman\|tukey\|flat_top`); `--segment-length` (`int`, default `0`, `>=0`); `--overlap` (`float`, default `0.5`, `>=0,<1`) | `coherence`; aliases `coherence`, `squared coherence`; `in=false`, `out=false`, `plot=false` |
| [spectral.band-power](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/timeseries_filter_spectral.jl) | `frdc spectral band-power` | `--handle` (`handle`, req, `SpectralDensityResult`); `--f-low` (`float`, default `0.19634954084936207` [`pi/16`]); `--f-high` (`float`, default `1.0471975511965976` [`pi/3`]) | `band_power`; alias `band power`; `in=true`, `out=false`, `plot=false` |
| [spectral.transfer](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/timeseries_filter_spectral.jl) | `frdc spectral transfer` | `--filter` (`symbol`, req, `hp\|baxter_king\|hamilton`); `--lambda` (`float`, default `1600`, `>=0`); `--truncation` (`int`, default `12`, `>=1`); `--pl` (`float`, default `6`, `>=2`); `--pu` (`float`, default `32`, `>pl`); `--horizon` (`int`, default `8`, `>=1`); `--n-freq` (`int`, default `256`, `>=1`) | `transfer_function`; aliases `transfer function`, `gain function`; `in=false`, `out=true`, `plot=true` |

# Examples

```bash
# Sample ACF/PACF with 68% default bands (override with --conf-level 0.95 for 5% bands)
frdc spectral acf --data :gnp_hamilton --lags 16 --save gnp_acf.jld2
frdc spectral pacf --data :gnp_hamilton --lags 16 --method levinson --conf-level 0.95

# Welch spectral density -> integrate business-cycle band power [pi/16, pi/3]
frdc spectral density --data :gnp_hamilton --method welch --window hann --save gnp_psd.jld2
frdc spectral band-power --handle gnp_psd.jld2 --f-low 0.19635 --f-high 1.04720

# Bivariate cross-spectrum and tabular squared coherence on Denmark money & income
frdc spectral cross --data :denmark --col-x LRM --col-y LRY --window hann --save dk_xspec.jld2
frdc spectral coherence --data :denmark --col-x LRM --col-y LRY --window hann

# Analytical HP(1600) filter gain and phase curve (no --data required)
frdc spectral transfer --filter hp --lambda 1600 --n-freq 256 --save hp_tf.jld2 --save-plot hp_tf.svg
```

# See also

* [Trend-Cycle Decomposition Filters and X-13ARIMA-SEATS Seasonal Adjustment](filters.md) - time-domain counterparts to `spectral.transfer` and `spectral.band-power`.
* [AR, MA, ARMA, ARIMA, SARIMA, and Fractional ARFIMA Models](arima.md) - parametric lag identification guided by ACF/PACF.
* [Diagnostic Tests](../teststat/diagnostics.md) - Ljung-Box, Breusch-Godfrey, and formal autocorrelation tests.
* [Math Kernels](../infrastructure/math-kernels.md) - HAC long-run variance and covariance estimators at zero frequency.
* [Reporting and Plotting](../infrastructure/reporting-plotting.md) - headless SVG/PNG rendering and tri-backend reports.

[^src-ts-fs]: Friedman-cli src/pillars/timeseries_filter_spectral.jl
[^mem-spectral-est]: MacroEconometricModels.jl src/timeseries/spectral/estimation.jl
[^mem-spectral-filt]: MacroEconometricModels.jl src/timeseries/spectral/filtering.jl
[^doc-contract]: Friedman-cli Agent Contract
