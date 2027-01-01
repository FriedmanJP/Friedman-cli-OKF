---
type: Feature
title: "First- and Second-Generation Panel Unit-Root, Cointegration, CD, and Hausman/AR Specification Tests"
description: "First- and second-generation panel unit-root tests (LLC, IPS, Hadri, Breitung, Fisher, CIPS, Moon-Perron, PANIC, summary), panel cointegration and causality (Pedroni, Kao, Westerlund, Fisher-Johansen, Dumitrescu-Hurlin), and panel specification diagnostics (CD, FE F, BP LM, Wooldridge AR, Modified Wald, Arellano-Bond AR)."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl
tags: [teststat, panel, unit-root, cointegration, pesaran-cd, cips, panic, pedroni, kao, westerlund, dumitrescu-hurlin, arellano-bond]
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
  - id: mem-panel-tests
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/regression/panel/tests.jl
    title: "MacroEconometricModels.jl src/regression/panel/tests.jl"
  - id: mem-dh
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/teststat/panel/dumitrescu_hurlin.jl
    title: "MacroEconometricModels.jl src/teststat/panel/dumitrescu_hurlin.jl"
  - id: mem-westerlund
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/teststat/panel/westerlund.jl
    title: "MacroEconometricModels.jl src/teststat/panel/westerlund.jl"
  - id: mem-pvar-ar
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/teststat/panel/pvar_ar_test.jl
    title: "MacroEconometricModels.jl src/teststat/panel/pvar_ar_test.jl"
  - id: docs-recipes
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/recipes.md
    title: "Friedman-cli recipes reference"
  - id: test-contracts-ts
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/test/contracts/test_contracts_teststat_full.jl
    title: "Friedman-cli teststat contract test suite"
---

All 20 longitudinal hypothesis tests live in `src/pillars/teststat_panel_diag.jl`, covering first-generation cross-sectionally independent unit-root tests (`test.llc`, `test.ips`, `test.breitung`, `test.hadri`, `test.fisher-panel`), second-generation factor-augmented tests (`test.pesaran-cips`, `test.moon-perron`, `test.panic`, plus the combined `test.panel-unit-root-summary` battery), panel cointegration and causality (`test.pedroni`, `test.kao`, `test.westerlund`, `test.fisher-johansen`, `test.dh-causality`), and post-estimation residual/effect diagnostics (`test.pesaran-cd`, `test.fixed-effects`, `test.breusch-pagan-lm`, `test.wooldridge-ar`, `test.modified-wald`, `test.arellano-bond-ar`).[^src-teststat-pd][^docs-recipes] The companion `test.hausman` (FE vs RE, or PMG vs MG) and `test.negative-weights` (TWFE staggered-DiD diagnostic) live in [Wald/LR/LM, Hausman, Weak-Instrument, Overidentification, Pre-Trend, and Distributional Tests](specification-iv.md).[^src-teststat-pd]

When passed a `PanelData` container (or raw tabular file with `--id-col` and `--time-col`), the nine panel unit-root ops pivot `--col` into a balanced wide `T x N` matrix containing only overlapping finite periods across all entities; if fewer than 3 overlapping periods remain, `_tp_panel_col_matrix` throws `data/validation` rather than silently dropping units.[^src-teststat-pd][^test-contracts-ts] Use `data.balance` from [Panel Operations](../data/panel-ops.md) first when working with heavily unbalanced panels, or run `test.pesaran-cd` on a fitted [Panel Regression](../regression/panel.md) handle to choose between first-generation tests (optional `--cs-demean`) and second-generation tests (`test.pesaran-cips`, `test.moon-perron`, `test.panic`).[^src-teststat-pd] Note that `test.hadri` flips null polarity relative to the other eight unit-root tests by testing the null of **panel stationarity**.[^src-teststat-pd]

All 20 longitudinal tests in `frdc v2.1.2` set `produces_handle = true` and `supports_plot = true` (`O, P` or `H, O, P`), including `test.panel-unit-root-summary`, `test.fisher-johansen`, `test.dh-causality`, and `test.arellano-bond-ar`, and emit structured `meta.test_metadata` via `extract_test_metadata` (covering `LLCResult`, `IPSResult`, `BreitungPanelResult`, `FisherPanelResult`, `HadriResult`, `PesaranCIPSResult`, `MoonPerronResult`, `PANICResult`, `PedroniResult`, `KaoResult`, `WesterlundResult`, `FisherJohansenResult`, `DumitrescuHurlinResult`, `ArellanoBondARTestResult`, and `PanelTestResult`).[^src-teststat-pd][^src-test-meta] Under `MacroEconometricModels v2.2.3`, `test_dh_causality` spaces lag lookups by panel cadence `dt = _panel_time_step(sort(unique(pd.time_id)))` across both unit Wald regressions and bootstrap resamples, and `test_westerlund` centers and Stine DoF-rescales bootstrap residual pools via `_bootstrap_residual_pool` (`k_y = n_reg + Int(!has_drift)` for `ei`, `1` or `1 + p` for `Δx_{i,j}`).[^mem-dh][^mem-westerlund] On dynamic panel GMM models (`--model ab` or `bb`) and, since `MacroEconometricModels v2.2.2`, GMM-estimated `PVARModel` handles (`fd_gmm`/`system_gmm`), `test.arellano-bond-ar` defaults to `--order 2`; confirm absence of second-order autocorrelation in first-differenced residuals alongside first-order autocorrelation (`--order 1`).[^src-teststat-pd][^mem-pvar-ar][^test-contracts-ts] `test.modified-wald` computes finite-`T`-scaled (`T_i / (T_i - 1)`) fourth-moment groupwise heteroskedasticity statistics with `df = N_used - 1` (`N_used >= 2` groups having `>= 2` observations).[^mem-panel-tests]

# Operations and options

Panel unit-root ops accept either a long `PanelData` (selecting one variable via `--col` and optional `--id-col`/`--time-col`) or a wide `T x N` matrix (optionally subsetted via `--cols`).

| CLI invocation | Op ID | Flags, defaults, choices & bounds | Role |
|---|---|---|---|
| `frdc test arellano-bond-ar` | [test.arellano-bond-ar](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: dynamic panel GMM `ab\|bb` or `PVARModel` `fd_gmm\|system_gmm`); `--order` (int, default `2`, `>= 1`) | H, O, P |
| `frdc test breitung` | [test.breitung](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--id-col`, `--time-col`, `--col` (str); `--cols` (array_string); `--trend` (`none\|constant\|trend`, default `constant`); `--lags` (int, default `0`, `>= 0`); `--cs-demean` (bool, default `false`) | O, P |
| `frdc test breusch-pagan-lm` | [test.breusch-pagan-lm](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: random-effects panel model) | H, O, P |
| `frdc test dh-causality` | [test.dh-causality](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--id-col`, `--time-col` (str); `--cause` (str, req); `--effect` (str, req); `--lags` (int, default `1`, `>= 1`); `--n-boot` (int, default `0`, `>= 0`). Forwards `rng`. | O, P |
| `frdc test fisher-johansen` | [test.fisher-johansen](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--id-col`, `--time-col` (str); `--cols` (array_string, default `[]`); `--trend` (`none\|constant\|unrestricted_constant\|trend\|unrestricted_trend`, default `constant`); `--lags` (int, default `2`, `>= 1`); `--combine` (`mw\|choi`, default `mw`) | O, P |
| `frdc test fisher-panel` | [test.fisher-panel](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--id-col`, `--time-col`, `--col` (str); `--cols` (array_string); `--base` (`adf\|pp`, default `adf`); `--combine` (`mw\|choi\|logit\|pm`, default `mw`); `--lags` (str, default `"auto"`: `auto\|aic\|bic\|hqic` or int); `--trend` (`none\|constant\|trend`, default `constant`); `--cs-demean` (bool, default `false`) | O, P |
| `frdc test fixed-effects` | [test.fixed-effects](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: panel fixed-effects model) | H, O, P |
| `frdc test hadri` | [test.hadri](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--id-col`, `--time-col`, `--col` (str); `--cols` (array_string); `--trend` (`constant\|trend`, default `constant`); `--hetero` (bool, default `true`); `--cs-demean` (bool, default `false`); `--kernel` (`qs\|bartlett`, default `qs`); `--bandwidth` (int, `>= 0`) | O, P |
| `frdc test ips` | [test.ips](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--id-col`, `--time-col`, `--col` (str); `--cols` (array_string); `--trend` (`constant\|trend`, default `constant`); `--lags` (str, default `"auto"`); `--max-lags` (int, `>= 0`); `--criterion` (`aic\|bic\|hqic`, default `aic`); `--cs-demean` (bool, default `false`) | O, P |
| `frdc test kao` | [test.kao](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--id-col`, `--time-col` (str); `--depvar` (str, req); `--indepvars` (array_string, default `[]`); `--lags` (str, default `"auto"`); `--bandwidth` (str, default `"auto"`) | O, P |
| `frdc test llc` | [test.llc](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--id-col`, `--time-col`, `--col` (str); `--cols` (array_string); `--trend` (`none\|constant\|trend`, default `constant`); `--lags` (str, default `"auto"`); `--max-lags` (int, `>= 0`); `--criterion` (`aic\|bic\|hqic`, default `aic`); `--cs-demean` (bool, default `false`) | O, P |
| `frdc test modified-wald` | [test.modified-wald](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: panel FE model; `df = N_used - 1`, `N_used >= 2`) | H, O, P |
| `frdc test moon-perron` | [test.moon-perron](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--id-col`, `--time-col`, `--col` (str); `--cols` (array_string); `--n-factors` (str, default `"auto"`); `--trend` (`none\|constant\|trend`, default `constant`) | O, P |
| `frdc test panel-unit-root-summary` | [test.panel-unit-root-summary](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--id-col`, `--time-col`, `--col` (str); `--cols` (array_string); `--n-factors` (str, default `"auto"`); `--lags` (str, default `"auto"`) | O, P |
| `frdc test panic` | [test.panic](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--id-col`, `--time-col`, `--col` (str); `--cols` (array_string); `--n-factors` (str, default `"auto"`); `--method` (`pooled\|individual`, default `pooled`); `--lags` (int, `>= 0`); `--trend` (`none\|constant\|trend`, default `constant`) | O, P |
| `frdc test pedroni` | [test.pedroni](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--id-col`, `--time-col` (str); `--depvar` (str, req); `--indepvars` (array_string, default `[]`); `--trend` (`none\|constant\|trend`, default `constant`); `--bandwidth` (str, default `"auto"`); `--lags` (int, default `2`, `>= 0`) | O, P |
| `frdc test pesaran-cd` | [test.pesaran-cd](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: panel regression model) | H, O, P |
| `frdc test pesaran-cips` | [test.pesaran-cips](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--id-col`, `--time-col`, `--col` (str); `--cols` (array_string); `--lags` (str, default `"auto"`); `--trend` (`none\|constant\|trend`, default `constant`) | O, P |
| `frdc test westerlund` | [test.westerlund](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--id-col`, `--time-col` (str); `--depvar` (str, req); `--indepvars` (array_string, default `[]`, 1..6); `--trend` (`none\|constant\|trend`, default `constant`); `--lags` (int, default `1`, `>= 0`); `--leads` (int, default `0`, `>= 0`); `--bandwidth` (int, default `2`, `>= 0`); `--n-boot` (int, default `0`, `>= 0`). Forwards `rng`. | O, P |
| `frdc test wooldridge-ar` | [test.wooldridge-ar](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: panel regression model) | H, O, P |

# Examples

```bash
# First- and second-generation panel unit-root tests on Penn World Table and Grunfeld panels
frdc test pesaran-cips --data :pwt --col rgdpe --lags auto
frdc test llc --data :grunfeld --col invest --lags auto --criterion aic
frdc test hadri --data :grunfeld --col invest --kernel bartlett --bandwidth 2
frdc test panel-unit-root-summary --data :grunfeld --col invest --n-factors 1 --lags 1

# Panel cointegration and Dumitrescu-Hurlin non-causality
frdc test pedroni --data :grunfeld --depvar invest --indepvars value
frdc test kao --data :grunfeld --depvar invest --indepvars value
frdc --seed 20260423 test westerlund --data :grunfeld --depvar invest --indepvars value --n-boot 99
frdc test fisher-johansen --data :grunfeld --cols invest,value --lags 1 --combine mw
frdc --seed 20260423 test dh-causality --data :grunfeld --cause value --effect invest --lags 1 --n-boot 99

# Panel FE / RE / Arellano-Bond specification diagnostics
frdc estimate regression panel-reg --data :grunfeld --depvar invest --indepvars value,capital --model fe --save p_fe.jld2
frdc estimate regression panel-reg --data :grunfeld --depvar invest --indepvars value,capital --model re --save p_re.jld2
frdc estimate regression panel-reg --data :grunfeld --depvar invest --indepvars value --model ab --save p_ab.jld2
frdc test pesaran-cd --handle p_fe.jld2
frdc test fixed-effects --handle p_fe.jld2
frdc test breusch-pagan-lm --handle p_re.jld2
frdc test wooldridge-ar --handle p_fe.jld2
frdc test modified-wald --handle p_fe.jld2
frdc test arellano-bond-ar --handle p_ab.jld2 --order 2
```

# See also

* [Panel Regression](../regression/panel.md) - FE, RE, FD, Between, CRE, Arellano-Bond, and Blundell-Bond estimators feeding these diagnostics.
* [Panel Operations](../data/panel-ops.md) - `data.balance` and panel indexing utilities before wide-matrix unit-root pivoting.
* [Wald/LR/LM, Hausman, Weak-Instrument, Overidentification, Pre-Trend, and Distributional Tests](specification-iv.md) - `test.hausman` (FE vs RE / PMG vs MG) and `test.negative-weights` for panel models.
* [Classical, Break-Robust, Seasonal, Fourier, Long-Memory, and Bubble Unit-Root Tests](unit-root.md) - single-series unit-root and stationarity counterparts.

[^src-teststat-pd]: Friedman-cli src/pillars/teststat_panel_diag.jl
[^src-test-meta]: Friedman-cli src/output/test_meta.jl
[^mem-panel-tests]: MacroEconometricModels.jl src/regression/panel/tests.jl
[^mem-dh]: MacroEconometricModels.jl src/teststat/panel/dumitrescu_hurlin.jl
[^mem-westerlund]: MacroEconometricModels.jl src/teststat/panel/westerlund.jl
[^mem-pvar-ar]: MacroEconometricModels.jl src/teststat/panel/pvar_ar_test.jl
[^docs-recipes]: Friedman-cli recipes reference
[^test-contracts-ts]: Friedman-cli teststat contract test suite
