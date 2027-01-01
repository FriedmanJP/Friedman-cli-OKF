---
type: Feature
title: "Classical, Break-Robust, Seasonal, Fourier, Long-Memory, and Bubble Unit-Root Tests"
description: "Univariate ADF, DF-GLS, ERS, Ng-Perron, PP, KPSS, Zivot-Andrews, two-break ADF, Lee-Strazicich LM, Fourier-ADF/KPSS, HEGY, GPH/Local Whittle, SADF/GSADF bubble, variance-ratio, unit-root battery, and VAR companion stability tests."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl
tags: [teststat, unit-root, stationarity, adf, kpss, dfgls, ers, ng-perron, zivot-andrews, fourier, hegy, long-memory, bubbles, variance-ratio]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:10Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:22Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:45:34Z", method: "machine-confirmed" }
sources:
  - id: src-teststat-ur
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl
    title: "Friedman-cli src/pillars/teststat_unitroot_coint.jl"
  - id: src-v220-dates
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/v220_ts_teststat.jl
    title: "Friedman-cli src/pillars/v220_ts_teststat.jl"
  - id: src-test-meta
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/test_meta.jl
    title: "Friedman-cli src/output/test_meta.jl"
  - id: mem-bubble
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/teststat/unitroot/bubble.jl
    title: "MacroEconometricModels.jl src/teststat/unitroot/bubble.jl"
  - id: docs-recipes
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/recipes.md
    title: "Friedman-cli recipes reference"
  - id: test-contracts-ts
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/test/contracts/test_contracts_teststat_full.jl
    title: "Friedman-cli teststat contract test suite"
---

The univariate unit-root and stationarity suite registered in `src/pillars/teststat_unitroot_coint.jl` spans classical left-tailed unit-root tests (`test.adf`, `test.pp`, `test.dfgls`, `test.ers`, `test.ng-perron`), right-tailed stationarity-null tests (`test.kpss`, `test.fourier-kpss`), sharp- and smooth-break tests (`test.za`, `test.adf-2break`, `test.lm-unitroot`, `test.fourier-adf`), seasonal HEGY (`test.hegy`), semiparametric fractional-integration estimators (`test.gph`, `test.local-whittle`), martingale variance-ratio tests (`test.variance-ratio`), and right-tailed explosive-bubble detectors (`test.sadf`, `test.gsadf`).[^src-teststat-ur] For confirmatory screening, `test.unit-root-summary` runs a configurable battery (defaulting to `adf`, `kpss`, `pp`) and synthesizes a stationarity conclusion without producing a saved handle or plot, while `test.stationarity-summary` accepts an estimated `VARModel` handle from [Reduced-Form VAR and BVAR](../multivariate/var.md) to check companion-matrix eigenvalues against the unit circle.[^src-teststat-ur][^test-contracts-ts]

Watch null-hypothesis polarity, multi-column auto-selection, and input transformations across this family. `test.kpss` and `test.fourier-kpss` test the null of **stationarity** (large positive statistics reject), whereas `test.sadf` and `test.gsadf` are **right-tailed** unit-root tests against mildly explosive alternatives and consume `--seed` for Monte Carlo or wild-bootstrap critical values (`--cv wildboot`).[^src-teststat-ur] `test.variance-ratio` expects **levels** (such as log-prices) because it differences internally, and omitting `--col` on a multi-column dataset triggers a warning that column 1 was auto-selected rather than failing silently.[^src-teststat-ur][^test-contracts-ts] Notice that `test.lm-unitroot` defaults to `--breaks 0` (Schmidt-Phillips) and expands to Lee-Strazicich minimum-LM with `--breaks 1` or `2`; `test.dfgls`, `test.ers`, and `test.ng-perron` default to `--lags maic` rather than `aic`.[^src-teststat-ur]

In `frdc` v2.1.1, calendar date propagation runs through `_v220_extract_ts_dates` in `src/pillars/v220_ts_teststat.jl`, formatting `TimeSeriesData` `Date`/`DateTime` vectors or yearly `time_index` entries as `YYYYQ#`, `YYYYH#`, `YYYY-MM`, `YYYY`, or `YYYY-MM-DD`.[^src-v220-dates] Those formatted labels are forwarded via upstream `dates=` to `test.adf-2break`, `test.za`, `test.lm-unitroot` (added in v2.1.0), `test.sadf`, and `test.gsadf`, so the underlying `MacroEconometricModels.jl` result structs carry calendar-aware `dates`, `break_dates`, or `episodes` labels alongside numeric indices when rendered via Envelope v2 tables and [Reporting and Plotting](../infrastructure/reporting-plotting.md).[^src-teststat-ur][^src-v220-dates][^docs-recipes] All 18 individual operations here (including `test.dfgls`, `test.gph`, and `test.local-whittle`) set `supports_plot = true` (`O, P` or `H, O, P`), leaving only `test.unit-root-summary` non-plottable (`produces_handle = false`, `supports_plot = false`); `MacroEconometricModels` `v2.2.2` also adds `plot_result` dispatches for `EDFTestResult`, `GPHResult`, and `LocalWhittleResult` (`test.edf` is upstream-only in `MEM` rather than a registered `frdc` op).[^src-teststat-ur] In `frdc v2.1.2`, envelopes attach structured `meta.test_metadata` via `extract_test_metadata` across all unit-root, bubble, and variance-ratio result structs: `test.adf` and `test.pp` report `cv_method = "mackinnon1996+cheung_lai1995"` and `pvalue_method = "mackinnon1996+cheung_lai1995"` (Cheung-Lai 1995 finite-sample critical values and MacKinnon 1996 p-values), and `test.unit-root-summary` attaches `per_test` metadata plus a `note` disclosing that `KPSS`, `ZA`, `Ng-Perron`, `Fourier-ADF`, and `DFGLS` map `trend=:none` to `:constant`.[^src-teststat-ur][^src-test-meta] Under `MacroEconometricModels v2.2.3`, `bubble.jl` centers and Stine DoF-rescales the wild-bootstrap AR(`p`) residual tail via `_bootstrap_residual_pool(tail_resid, p + 1; center=true, dof_adjust=true)` (`k = p + 1`: grand mean plus `p` AR lags) so its variance matches the initial `wb_resid[1:p]` segment.[^mem-bubble]

# Operations and options

All `test.*` unit-root ops use `--kebab-case` long flags only; pass `--data :<name>` with a leading colon for built-in example datasets. `Role` uses `H` = accepts handle, `O` = produces handle, `P` = supports `plot`.

| CLI invocation | Op ID | Flags, defaults, choices & bounds | Role |
|---|---|---|---|
| `frdc test adf` | [test.adf](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--lags` (str, default `"aic"`: int or `aic\|bic\|hqic`); `--max-lags` (int, `>= 0`); `--trend` (`none\|constant\|trend`, default `constant`) | O, P |
| `frdc test adf-2break` | [test.adf-2break](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--trend` (`level\|both`, default `level`); `--lags` (str, default `"aic"`); `--max-lags` (int, `>= 0`); `--trim` (float, default `0.1`, `[0, 0.5)`). Forwards `dates`. | O, P |
| `frdc test dfgls` | [test.dfgls](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--trend` (`constant\|trend`, default `constant`); `--lags` (str, default `"maic"`: int or `maic\|aic\|bic\|hqic`); `--max-lags` (int, `>= 0`) | O, P |
| `frdc test ers` | [test.ers](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--trend` (`constant\|trend`, default `constant`); `--lags` (str, default `"maic"`: int or `maic\|aic\|bic\|hqic`); `--max-lags` (int, `>= 0`) | O, P |
| `frdc test fourier-adf` | [test.fourier-adf](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--trend` (`constant\|trend`, default `constant`); `--fmax` (int, default `3`, `>= 1`; doc range `1..5`); `--lags` (str, default `"aic"`); `--max-lags` (int, `>= 0`); `--trim` (float, default `0.15`, `[0, 0.5)`) | O, P |
| `frdc test fourier-kpss` | [test.fourier-kpss](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--trend` (`constant\|trend`, default `constant`); `--fmax` (int, default `3`, `>= 1`; doc range `1..3`); `--bandwidth` (int, `>= 0`) | O, P |
| `frdc test gph` | [test.gph](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--n-freq` (str, default `"default"`: `default` or int `>= 2`); `--trim` (int, default `0`, `>= 0`) | O, P |
| `frdc test gsadf` | [test.gsadf](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--r0` (str, default `"auto"`: `auto` or float in `(0, 1)`); `--lags` (int, default `0`, `>= 0`); `--n-sim` (int, default `999`, `>= 1`); `--cv` (`asymptotic\|wildboot`, default `asymptotic`). Forwards `dates`, `rng`. | O, P |
| `frdc test hegy` | [test.hegy](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--frequency` (int, default `4`, `>= 1`; `4`=quarterly, `12`=monthly); `--trend` (`none\|constant\|const_seas\|const_trend\|const_trend_seas`, default `const_trend_seas`); `--lags` (str, default `"auto"`: `auto\|aic\|bic` or int) | O, P |
| `frdc test kpss` | [test.kpss](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--trend` (`constant\|trend`, default `constant`); `--bandwidth` (str, default `"auto"`: `auto` or int) | O, P |
| `frdc test lm-unitroot` | [test.lm-unitroot](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--breaks` (int, default `0`, `>= 0`; `0\|1\|2`); `--trend` (`level\|both`, default `level`); `--lags` (str, default `"aic"`); `--max-lags` (int, `>= 0`); `--trim` (float, default `0.15`, `[0, 0.5)`). Forwards `dates` (v2.1.0). | O, P |
| `frdc test local-whittle` | [test.local-whittle](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--n-freq` (str, default `"default"`: `default` or int `>= 2`); `--max-iter` (int, default `1000`, `>= 1`) | O, P |
| `frdc test ng-perron` | [test.ng-perron](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--trend` (`constant\|trend`, default `constant`); `--lags` (str, default `"maic"`: int or `maic\|aic\|bic\|hqic`); `--max-lags` (int, `>= 0`) | O, P |
| `frdc test pp` | [test.pp](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--trend` (`none\|constant\|trend`, default `constant`); `--bandwidth` (str, default `"auto"`: `auto` or int) | O, P |
| `frdc test sadf` | [test.sadf](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--r0` (str, default `"auto"`: `auto` or float in `(0, 1)`); `--lags` (int, default `0`, `>= 0`); `--n-sim` (int, default `999`, `>= 1`); `--cv` (`asymptotic\|wildboot`, default `asymptotic`). Forwards `dates`, `rng`. | O, P |
| `frdc test stationarity-summary` | [test.stationarity-summary](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--handle` (handle, req: estimated `VARModel` handle) | H, O, P |
| `frdc test unit-root-summary` | [test.unit-root-summary](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--tests` (array_string, default `["adf","kpss","pp"]`); `--trend` (`none\|constant\|trend`, default `constant`) | — |
| `frdc test variance-ratio` | [test.variance-ratio](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--periods` (array_int, default `[2,4,8,16]`); `--method` (`lomackinlay\|wright`, default `lomackinlay`); `--n-boot` (int, default `0`, `>= 0`); `--robust` (bool, default `true`); `--boot-weights` (`rademacher\|normal`, default `rademacher`). Forwards `rng`. | O, P |
| `frdc test za` | [test.za](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--col` (str); `--trend` (`constant\|trend\|both`, default `both`); `--trim` (float, default `0.15`, `[0, 0.5)`); `--lags` (str, default `"aic"`); `--max-lags` (int, `>= 0`); `--outlier` (`io\|ao`, default `io`). Forwards `dates`. | O, P |

# Examples

```bash
# Classical ADF, GLS-detrended DF-GLS, and confirmatory unit-root battery on Danish money demand
frdc test adf --data :denmark --col LRM --trend constant
frdc test dfgls --data :denmark --col LRM --lags maic --trend trend
frdc test unit-root-summary --data :denmark --col LRM --tests adf,kpss,pp --trend constant

# Break-robust Lee-Strazicich LM and Zivot-Andrews tests (calendar dates propagated from :nile)
frdc test lm-unitroot --data :nile --breaks 1 --trend both --trim 0.15 --save lm_nile.jld2
frdc test za --data :nile --trend both --outlier io --save za_nile.jld2

# Seasonal HEGY on quarterly NSA GDP, long-memory GPH, and seeded GSADF bubble test
frdc test hegy --data :us_nsa_q --frequency 4 --trend const_trend_seas --lags auto
frdc test gph --data :nile --n-freq default
frdc --seed 20260423 test gsadf --data :nile --lags 1 --n-sim 199 --cv asymptotic --save gsadf.jld2

# Variance-ratio random-walk check and VAR companion-matrix stability summary
frdc test variance-ratio --data :denmark --col LRM --periods 2,4,8 --method lomackinlay
frdc estimate multivariate var --data :denmark --cols LRM,LRY,IBO,IDE --lags 2 --save denmark_var.jld2
frdc test stationarity-summary --handle denmark_var.jld2
```

# See also

* [Engle-Granger, Phillips-Ouliaris, Johansen, Bounds, Gregory-Hansen, and VECM Restriction Tests](cointegration.md) - cointegration rank and equilibrium tests for `I(1)` series.
* [First- and Second-Generation Panel Unit-Root, Cointegration, CD, and Hausman/AR Specification Tests](panel-tests.md) - longitudinal LLC, IPS, CIPS, and PANIC unit-root suites.
* [Chow, Andrews, Bai-Perron, CUSUM, Nyblom, Factor-Break, and Nonlinearity Tests](structural-breaks.md) - regression and factor-loading parameter-break tests.
* [ARIMA, SARIMA, ARFIMA, and Automatic Order Selection](../timeseries/arima.md) - Box-Jenkins and fractional-integration estimation following unit-root screening.
* [Reporting and Plotting](../infrastructure/reporting-plotting.md) - Envelope v2 tables and headless plotting for saved unit-root and bubble handles.

[^src-teststat-ur]: Friedman-cli src/pillars/teststat_unitroot_coint.jl
[^src-v220-dates]: Friedman-cli src/pillars/v220_ts_teststat.jl
[^src-test-meta]: Friedman-cli src/output/test_meta.jl
[^mem-bubble]: MacroEconometricModels.jl src/teststat/unitroot/bubble.jl
[^docs-recipes]: Friedman-cli recipes reference
[^test-contracts-ts]: Friedman-cli teststat contract test suite
