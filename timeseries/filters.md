---
type: Feature
title: "Trend-Cycle Decomposition Filters and X-13ARIMA-SEATS Seasonal Adjustment"
description: "Univariate trend-cycle extraction via HP, Phillips-Shi boosted HP, Hamilton regression, Baxter-King, FFT bandpass, and Beveridge-Nelson filters alongside X-13ARIMA-SEATS and X-11 seasonal adjustment."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_filter_spectral.jl
tags: [filters, hp-filter, boosted-hp, hamilton, baxter-king, bandpass, beveridge-nelson, x13, seasonal-adjustment]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:05:00Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:46:56Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
sources:
  - id: src-ts-fs
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_filter_spectral.jl
    title: "Friedman-cli src/pillars/timeseries_filter_spectral.jl"
  - id: mem-boosted-hp
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/timeseries/filters/boosted_hp.jl
    title: "MacroEconometricModels.jl src/timeseries/filters/boosted_hp.jl"
  - id: doc-recipes
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/recipes.md
    title: "Friedman-cli Canonical Agent Recipes"
---

`src/pillars/timeseries_filter_spectral.jl` implements six univariate trend-cycle decompositions plus pure-Julia `X-13ARIMA-SEATS` / `X-11` seasonal adjustment, all returning persistable, plottable handles (`produces_handle = true`, `supports_plot = true`) that preserve `TimeSeriesData` date indices when present.[^src-ts-fs][^doc-recipes] Use the decision guide below to match each filter to the series's stochastic properties, endpoint sensitivity, and frequency-domain objective rather than defaulting blindly to Hodrick-Prescott.[^src-ts-fs]

| Filter | Core assumption & output | Endpoint / spurious-cycle profile | When to choose |
|---|---|---|---|
| `filter.hp` | Penalized second-difference smoother (`--lambda`: `1600` quarterly, `14400` monthly, `6.25` annual) | Two-sided; notable endpoint revision and spurious cycles on pure random walks | Classic business-cycle benchmarking or replication of canonical HP output gaps |
| `filter.boosted-hp` | Iterated HP boosting (Phillips-Shi 2021) with `--stopping bic\|adf\|fixed` (`adf` requires `T >= 20`) | Adapts iterations to remove residual unit-root trends from the HP cycle | Macro series with strong stochastic drift or structural trend breaks where standard HP under-smooths |
| `filter.hamilton` | One-sided OLS projection of `y_{t+h}` on `p` lags at `t` (`--horizon 8 --lags 4` quarterly) | Zero two-sided look-ahead revision; avoids spurious HP cycles, drops first `h + p - 1` obs | Real-time output-gap work, `I(1)`/`I(2)` series without pre-differencing, robustness against HP critiques |
| `filter.baxter-king` | Symmetric fixed-lag MA bandpass (`--pl 6 --pu 32 --truncation 12` quarters) | Ideal-filter approximation; trims `K` observations at both ends | Symmetric isolation of NBER business-cycle bands (6–32 quarters) when endpoint loss is acceptable |
| `filter.bandpass` | Ideal frequency-domain FFT cutoff over `[--f-low, --f-high]` radians | Full-sample zero-trim output; circular FFT wrap-around near endpoints | Spectral-band visualization or quick cycle extraction matching `spectral.band-power` cutoffs |
| `filter.beveridge-nelson` | Permanent-transitory decomposition via `arima` (`MA(infinity)`) or correlated `statespace` | One-sided model-based trend equal to long-run conditional forecast minus drift | Economic trend-cycle decomposition allowing correlated permanent and transitory shocks (Morley-Nelson-Zivot) |
| `filter.x13` | `regARIMA` pre-adjustment (trading-day, Easter, outliers) + `seats` or `x11` decomposition | Model-based forecast-extended adjustment (`--model auto` or `'p,d,q,P,D,Q'`) | Removing monthly (`--frequency 12`) or quarterly (`4`) seasonality and calendar effects prior to cycle filtering |

For analytical gain and phase responses of `hp`, `baxter_king`, and `hamilton` filters, invoke `spectral.transfer` documented in [spectral analysis](spectral.md); for parametric unobserved-components trends with seasonal dummies or trigonometric terms, compare against `local-level`, `local-linear-trend`, and `bsm` in [state-space models](statespace.md).[^src-ts-fs] Note that `filter.boosted-hp --stopping adf` enforces `T >= 20` (returning `spec/invalid`, exit `4` on shorter series), `filter.x13 --start` strictly requires a 2-element integer array `[year, period]`, and `--model` takes either `'auto'` or the 6-integer CSV string `'p,d,q,P,D,Q'`.[^src-ts-fs][^mem-boosted-hp]

# Operations and options

| Operation | CLI invocation | Options (`--kebab-case`, type, default, choices/bounds) | Upstream / Handle & Plot |
|---|---|---|---|
| [filter.hp](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_filter_spectral.jl) | `frdc filter hp` | `--data` (`string`, req); `--col` (`string`, opt); `--lambda` (`float`, default `1600`, `>=0`) | `filter_hp`; aliases `hp`, `hp filter`, `hodrick prescott`, `output gap`; `in=false`, `out=true`, `plot=true` |
| [filter.boosted-hp](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_filter_spectral.jl) | `frdc filter boosted-hp` | `--data` (`string`, req); `--col` (`string`, opt); `--lambda` (`float`, default `1600`, `>=0`); `--stopping` (`symbol`, default `bic`, `bic\|adf\|fixed`; `adf` requires `T >= 20`); `--max-iter` (`int`, default `100`, `>=1`); `--alpha` (`float`, default `0.05`, `>0,<1`) | `filter_boosted_hp`; aliases `boosted hp`, `bhp`; `in=false`, `out=true`, `plot=true` |
| [filter.hamilton](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_filter_spectral.jl) | `frdc filter hamilton` | `--data` (`string`, req); `--col` (`string`, opt); `--horizon` (`int`, default `8`, `>=1`); `--lags` (`int`, default `4`, `>=1`) | `filter_hamilton`; alias `hamilton filter`; `in=false`, `out=true`, `plot=true` |
| [filter.baxter-king](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_filter_spectral.jl) | `frdc filter baxter-king` | `--data` (`string`, req); `--col` (`string`, opt); `--pl` (`int`, default `6`, `>=1`); `--pu` (`int`, default `32`, `>=1`); `--truncation` (`int`, default `12`, `>=1`) | `filter_baxter_king`; aliases `bk`, `baxter king`, `bk filter`; `in=false`, `out=true`, `plot=true` |
| [filter.bandpass](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_filter_spectral.jl) | `frdc filter bandpass` | `--data` (`string`, req); `--col` (`string`, opt); `--f-low` (`float`, default `0.19634954084936207` [`pi/16`]); `--f-high` (`float`, default `1.0471975511965976` [`pi/3`]) | `filter_bandpass`; aliases `cf`, `christiano fitzgerald`, `bandpass filter`; `in=false`, `out=true`, `plot=true` |
| [filter.beveridge-nelson](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_filter_spectral.jl) | `frdc filter beveridge-nelson` | `--data` (`string`, req); `--col` (`string`, opt); `--method` (`symbol`, default `arima`, `arima\|statespace`); `--ar-order` (`string`, default `auto`); `--ma-order` (`string`, default `auto`); `--max-terms` (`int`, default `500`, `>=1`); `--cycle-order` (`int`, default `2`, `1` or `2` for `statespace`) | `filter_beveridge_nelson`; aliases `beveridge nelson`, `bn filter`; `in=false`, `out=true`, `plot=true` |
| [filter.x13](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/timeseries_filter_spectral.jl) | `frdc filter x13` | `--data` (`string`, req); `--col` (`string`, opt); `--frequency` (`int`, default `12`, `>=1`); `--method` (`symbol`, default `seats`, `seats\|x11`); `--start` (`array_int`, default `[1, 1]`); `--transform` (`symbol`, default `auto`, `auto\|log\|none`); `--model` (`string`, default `auto`, `'auto'` or `'p,d,q,P,D,Q'`); `--trading-day` (`bool`, default `false`); `--easter` (`bool`, default `false`); `--easter-window` (`int`, default `8`, `>=0`); `--outliers` (`bool`, default `true`); `--critical-value` (`float`, default `0`) | `filter_x13`; aliases `x13`, `x11`, `seats`, `seasonal adjustment`, `x13 arima`; `in=false`, `out=true`, `plot=true` |

# Examples

```bash
# Compare HP, boosted HP (BIC stopping), Hamilton, and Beveridge-Nelson on GNP growth
frdc filter hp --data :gnp_hamilton --lambda 1600 --save hp.jld2 --save-plot hp.svg
frdc filter boosted-hp --data :gnp_hamilton --lambda 1600 --stopping bic --max-iter 100 --save bhp.jld2
frdc filter hamilton --data :gnp_hamilton --horizon 8 --lags 4 --save ham.jld2
frdc filter beveridge-nelson --data :gnp_hamilton --method statespace --cycle-order 2 --save bn.jld2

# Baxter-King (6-32 quarter cycles) and ideal FFT bandpass
frdc filter baxter-king --data :gnp_hamilton --pl 6 --pu 32 --truncation 12 --save bk.jld2
frdc filter bandpass --data :gnp_hamilton --f-low 0.19635 --f-high 1.04720 --save bp.jld2

# X-13ARIMA-SEATS seasonal adjustment on monthly US NSA series
frdc filter x13 --data :us_nsa --frequency 12 --method seats --transform auto --model auto --outliers --save x13.jld2
```

# See also

* [Autocorrelation, Spectral Density, Cross-Spectra, Coherence, and Transfer Functions](spectral.md) - `spectral.transfer` gain/phase curves and `spectral.band-power` integration.
* [Linear State-Space, Unobserved Components, Simulation Smoothing, and TVP Regression](statespace.md) - parametric unobserved-components and Harvey BSM alternatives.
* [AR, MA, ARMA, ARIMA, SARIMA, and Fractional ARFIMA Models](arima.md) - seasonal SARIMA modeling when preserving seasonality inside the model.
* [Structural Break Tests](../teststat/structural-breaks.md) - break testing before choosing smooth vs boosted trend extraction.
* [Data Transforms](../data/transforms.md) - differencing, growth rates, rolling windows, and FRED `tcode` transformations.

[^src-ts-fs]: Friedman-cli src/pillars/timeseries_filter_spectral.jl
[^mem-boosted-hp]: MacroEconometricModels.jl src/timeseries/filters/boosted_hp.jl
[^doc-recipes]: Friedman-cli Canonical Agent Recipes
