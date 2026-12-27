---
type: Feature
title: "Mixed-Frequency DFM, BVAR, and Bridge Nowcasting and Vintage News Decomposition"
description: "Mixed-frequency monthly-to-quarterly nowcasting via Bańbura-Modugno DFMs, Bayesian VARs, and bridge equations, paired with vintage-revision news decomposition supporting index or calendar target periods."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_factor_select.jl
tags: [nowcast, mixed-frequency, dfm, bvar, bridge, news-decomposition, multivariate]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:05:00Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-24T00:31:41Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
sources:
  - id: src-mv-factors
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_factor_select.jl
    title: "Friedman-cli factor models and nowcasting estimation pillar"
  - id: src-post-est
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/post_estimation.jl
    title: "Friedman-cli post-estimation nowcast and news pillar"
  - id: doc-quickref
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/docs/src/quickref.md
    title: "Friedman-cli agent quickref"
  - id: mem-nowcast-news
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/5581f91e/src/multivariate/nowcast/news.jl
    title: "MacroEconometricModels src/multivariate/nowcast/news.jl"
  - id: src-plot-xfm
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/plotting/plot_transforms.jl
    title: "Friedman-cli src/plotting/plot_transforms.jl"
  - id: mem-plot-nowcast
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/5581f91e/src/plotting/multivariate/nowcast.jl
    title: "MacroEconometricModels src/plotting/multivariate/nowcast.jl"
---

Real-time macroeconomic monitoring combines high-frequency monthly indicators released asynchronously with low-frequency quarterly targets such as GDP. All three estimation operations — `estimate.multivariate.nowcast-dfm` (Bańbura-Modugno state-space DFM via Kalman EM), `estimate.multivariate.nowcast-bvar` (mixed-frequency Bayesian VAR with `conjugate` or `litterman` priors), and `estimate.multivariate.nowcast-bridge` (bridge equations projecting monthly indicators to quarterly targets) — enforce a canonical column ordering: the first `--n-monthly` leading columns hold monthly indicators, and the trailing `--n-quarterly` columns hold quarterly target series observed at quarter-end rows (with missing intra-quarter entries).[^src-mv-factors]

Choose `nowcast-dfm` when tracking a broad panel of ragged-edge indicators with optional block-loading restrictions (`--blocks` 2D binary JSON matrix) and AR(1) or i.i.d. idiosyncratic errors (`--idio ar1|iid`); choose `nowcast-bvar` for small-to-medium systems where Minnesota shrinkage (`--lambda0`, `--theta0`, `--miu0`, `--alpha0`, optional `--theta-cross0` for Litterman cross-variable tightness) dominates latent factor compression; and choose `nowcast-bridge` for transparent indicator-by-indicator autoregressive bridge regressions (`--lag-monthly`, `--lag-quarterly`, `--lag-target`).[^src-mv-factors] All three estimation commands now advertise `supports_plot=true` (`H, O, P`): `NowcastDFM` supports `--view overview|heatmap|contributions` (`overview` default), while `NowcastBVAR` and `NowcastBridge` support `--view overview|heatmap` (`overview` default), alongside plotting on `nowcast.run` and `nowcast.news`.[^src-mv-factors][^src-post-est][^src-plot-xfm][^mem-plot-nowcast]

After persisting a `NowcastDFM`, `NowcastBVAR`, or `NowcastBridge` handle (or a [Generalized Dynamic Factor Model](factors.md) handle paired with updated `--data`, `--horizons`, and `--n-lags`), run `nowcast.run` to produce current-quarter point nowcasts for `--target-var`.[^src-post-est] To explain *why* a nowcast moved between two data vintages (`--old-data` and `--new-data`), invoke `nowcast.news` on a **`NowcastDFM` or `NowcastBVAR` handle** (not `NowcastBridge` or `GDFM`): in `frdc v2.1.0`, **`--target-period` accepts either a 1-based integer period index string (e.g., `"52"`) or a calendar date label (e.g., `"2020-03-01"` or `"2020Q1"`)**, requiring attached `dates` on the model, vintage `TimeSeriesData`, or explicit `--dates` labels (`"2020Q1"` matches quarterly labels verbatim, while ISO dates also match across monthly/quarterly/yearly/daily formatted dates), alongside optional `--groups`, `--group-names`, and `--varnames` overrides for clean release-group attribution tables.[^src-post-est][^doc-quickref][^mem-nowcast-news]

# Operations and options

All 5 operations accept handles, produce persistable JLD2 v2 handles, and support plotting (`accepts_handle=true`, `produces_handle=true`, `supports_plot=true`). Estimation views are `overview|heatmap|contributions` on `NowcastDFM` and `overview|heatmap` on `NowcastBVAR`/`NowcastBridge` (`overview` default). Required flags are marked with `*`.

| Operation | CLI command | Key `--kebab-case` flags (type, default, choices/bounds) | Role (H-/H+/P) |
|---|---|---|---|
| [estimate.multivariate.nowcast-bridge](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_factor_select.jl) | `frdc estimate multivariate nowcast-bridge` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`, `daily\|weekly\|monthly\|quarterly\|semiannual\|yearly\|mixed\|other`); `--date-col` (string); `--n-monthly`* (int, `>=1`); `--n-quarterly`* (int, `>=1`); `--lag-monthly` (int, `1`, `>=1`); `--lag-quarterly` (int, `1`, `>=1`); `--lag-target` (int, `1`, `>=1`) | Accepts data, produces handle, plottable (`overview\|heatmap`) |
| [estimate.multivariate.nowcast-bvar](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_factor_select.jl) | `frdc estimate multivariate nowcast-bvar` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`, `daily\|weekly\|monthly\|quarterly\|semiannual\|yearly\|mixed\|other`); `--date-col` (string); `--n-monthly`* (int, `>=1`); `--n-quarterly`* (int, `>=1`); `--lags` (int, `5`, `>=1`); `--tol` (float, `>0`); `--max-iter` (int, `>=1`); `--lambda0` (float, `0.2`, `>0`); `--theta0` (float, `1`, `>0`); `--miu0` (float, `1`); `--alpha0` (float, `2`, `>0`); `--prior` (symbol, `conjugate`, `conjugate\|litterman`); `--theta-cross0` (float, `>0`) | Accepts data, produces handle, plottable (`overview\|heatmap`) |
| [estimate.multivariate.nowcast-dfm](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_factor_select.jl) | `frdc estimate multivariate nowcast-dfm` | `--data`* (handle); `--cols` (array_string); `--frequency` (symbol, `quarterly`, `daily\|weekly\|monthly\|quarterly\|semiannual\|yearly\|mixed\|other`); `--date-col` (string); `--n-monthly`* (int, `>=1`); `--n-quarterly`* (int, `>=1`); `--factors` (int, `2`, `>=1`); `--lags` (int, `1`, `>=1`); `--idio` (symbol, `ar1`, `ar1\|iid`); `--blocks` (json); `--max-iter` (int, `100`, `>=1`); `--tol` (float, `>0`) | Accepts data, produces handle, plottable (`overview\|heatmap\|contributions`) |
| [nowcast.news](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/post_estimation.jl) | `frdc nowcast news` | `--handle`* (handle); `--old-data`* (handle); `--new-data`* (handle); `--target-period`* (string: 1-based index or calendar date label such as `'2020-03-01'` / `'2020Q1'`); `--target-var` (string); `--groups` (array_int); `--group-names` (array_string); `--dates` (array_string); `--varnames` (array_string) | Accepts handle, produces handle, plottable |
| [nowcast.run](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/post_estimation.jl) | `frdc nowcast run` | `--handle`* (handle); `--data` (handle, required for GDFM); `--horizons` (int, `>=1`); `--target-var` (string); `--n-lags` (int, `>=1`) | Accepts handle, produces handle, plottable |

# Examples

```bash
# Simulate a mixed-frequency panel (10 leading monthly + 2 trailing quarterly columns) and fit all 3 models
frdc data simulate --dgp mixed_frequency_panel --n-obs 120 --seed 42 --save mf_data.jld2
frdc estimate multivariate nowcast-dfm --data mf_data.jld2 --n-monthly 10 --n-quarterly 2 --factors 2 --lags 1 --idio ar1 --save nc.jld2#dfm
frdc estimate multivariate nowcast-bvar --data mf_data.jld2 --n-monthly 10 --n-quarterly 2 --lags 5 --prior conjugate --save nc.jld2#bvar
frdc estimate multivariate nowcast-bridge --data mf_data.jld2 --n-monthly 10 --n-quarterly 2 --lag-monthly 1 --lag-quarterly 1 --lag-target 1 --save nc.jld2#bridge

# Produce current-quarter nowcast and plot
frdc nowcast run --handle nc.jld2#dfm --save nc.jld2#run --save-plot nowcast.svg

# Decompose revisions between two vintages (1-based index for undated panels; calendar labels like 2020Q1 require attached dates or --dates)
frdc nowcast news --handle nc.jld2#dfm --old-data vintage_old.csv --new-data vintage_new.csv --target-period 120 --groups 1,1,1,1,1,2,2,2,2,2,3,3 --group-names Real,Survey,Target --save nc.jld2#news --save-plot news.svg
```

# See also

* [Factor Models and FAVAR](factors.md) - static PCA, Kalman-EM DFMs, and GDFM handles usable in `nowcast.run`.
* [Bayesian VAR Estimation](bvar.md) - Minnesota and GLP priors related to `estimate.multivariate.nowcast-bvar`.
* [Frequency Alignment and Ragged Edge](../data/frequency.md) - inspect ragged edges, align mixed frequencies, and aggregate/disaggregate series prior to nowcasting.
* [Missing Data and Imputation](../data/missing.md) - diagnose missingness patterns across real-time vintages.
* [Impulse Responses, FEVD, and Forecasting](innovation-forecast.md) - multi-step `forecast.run` and `forecast.evaluate` for nowcast accuracy benchmarking.

[^src-mv-factors]: Friedman-cli factor models and nowcasting estimation pillar
[^src-post-est]: Friedman-cli post-estimation nowcast and news pillar
[^doc-quickref]: Friedman-cli agent quickref
[^mem-nowcast-news]: MacroEconometricModels src/multivariate/nowcast/news.jl
[^src-plot-xfm]: Friedman-cli src/plotting/plot_transforms.jl
[^mem-plot-nowcast]: MacroEconometricModels src/plotting/multivariate/nowcast.jl
