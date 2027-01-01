---
type: Feature
title: "Chow, Andrews, Bai-Perron, CUSUM, Nyblom, Factor-Break, and Nonlinearity Tests"
description: "Known-date Chow, unknown-date Andrews/Andrews-Ploberger, multiple-break Bai-Perron, recursive CUSUM/CUSUMSQ, volatility Nyblom score, high-dimensional factor-loading break, Hansen threshold, STAR linearity, and NARDL symmetry tests."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl
tags: [teststat, structural-breaks, stability, chow, andrews, bai-perron, cusum, nyblom, factor-break, nonlinearity, star, nardl]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:10Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:22Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:45:34Z", method: "machine-confirmed" }
sources:
  - id: src-teststat-ur
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl
    title: "Friedman-cli src/pillars/teststat_unitroot_coint.jl"
  - id: src-teststat-pd
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl
    title: "Friedman-cli src/pillars/teststat_panel_diag.jl"
  - id: src-v220-dates
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/v220_ts_teststat.jl
    title: "Friedman-cli src/pillars/v220_ts_teststat.jl"
  - id: src-test-meta
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/test_meta.jl
    title: "Friedman-cli src/output/test_meta.jl"
  - id: src-model-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/model_views.jl
    title: "Friedman-cli src/output/model_views.jl"
  - id: test-contracts-ts
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/test/contracts/test_contracts_teststat_full.jl
    title: "Friedman-cli teststat contract test suite"
---

Parameter-stability, structural-break, and nonlinearity tests split between `src/pillars/teststat_unitroot_coint.jl` (`test.chow`, `test.cusum`, `test.cusumsq`, `test.nyblom`, `test.andrews`, `test.bai-perron`) and `src/pillars/teststat_panel_diag.jl` (`test.factor-break`, `test.hansen-linearity`, `test.star-linearity`, `test.symmetry`).[^src-teststat-ur][^src-teststat-pd] Choose the regression test according to prior knowledge of break dates: `test.chow` tests one or more **known** observation indices (`--breaks`, with `--type breakpoint` or predictive-failure `forecast`) on a fitted `RegModel`, `test.cusum` and `test.cusumsq` track recursive residuals and residual squares without imposing a break date, `test.andrews` scans an unknown single break using nine Andrews / Andrews-Ploberger functionals (`supwald`, `suplr`, `suplm`, `expwald`, `explr`, `explm`, `meanwald`, `meanlr`, `meanlm`), and `test.bai-perron` estimates up to `--max-breaks` optimal segments via dynamic programming with a macroeconomic default `--conf-level 0.68`.[^src-teststat-ur][^test-contracts-ts]

Beyond linear regressions, `test.nyblom` evaluates Hansen/Nyblom score constancy on saved volatility handles (ARCH/GARCH/EGARCH/GJR-GARCH) from [Volatility Models](../timeseries/volatility.md), and `test.factor-break` tests loading instability in high-dimensional panels (via either a `FactorModel` handle from [Factor Models and QFM](../multivariate/factors.md) or raw `--data` with `--n-factors`) using `breitung_eickmeier`, `chen_dolado_gonzalo`, or `han_inoue` — in raw `--data` mode, omitting `--n-factors` works only with `chen_dolado_gonzalo` (the CLI default `breitung_eickmeier` and `han_inoue` require `--n-factors`).[^src-teststat-ur][^src-teststat-pd] In `frdc` v2.1.1, `_v220_extract_ts_dates` propagates calendar date strings (`YYYYQ#`, `YYYYH#`, `YYYY-MM`, `YYYY`, `YYYY-MM-DD`) via upstream `dates=` to `test.andrews`, `test.bai-perron`, and (newly in v2.1.0) `test.factor-break` when invoked on raw `TimeSeriesData` inputs (in `--handle` mode, `FactorModel.dates` is forwarded automatically).[^src-v220-dates][^src-teststat-pd]

To separate abrupt structural breaks from state-dependent regime dynamics before fitting models in [Multivariate GARCH and Nonlinear Time Series](../timeseries/mgarch-nonlinear.md) or [ARDL, NARDL, and MIDAS](../timeseries/ardl-midas.md), run `test.hansen-linearity` (sup-LM bootstrap test requiring `--depvar` and defaulting `--threshold-var` to the last column when omitted), `test.star-linearity` (Luukkonen-Saikkonen-Teräsvirta test requiring `--ar-order`), or `test.symmetry` (long-run and short-run asymmetry Wald tests on a saved `NARDLModel` handle).[^src-teststat-pd][^test-contracts-ts] All ten ops in this concept set `produces_handle = true` and `supports_plot = true` in `frdc v2.1.2` (including `test.nyblom`, `test.factor-break`, `test.hansen-linearity`, `test.star-linearity`, and `test.symmetry`).[^src-teststat-ur][^src-teststat-pd] Envelopes attach structured `meta.test_metadata` across `BaiPerronResult`, `AndrewsResult`, `StabilityResult`, `FactorBreakResult`, `HansenLinearityTest`, `STARLinearityTest`, `NARDLSymmetryTest`, and `NyblomTestResult`, and `BaiPerronResult` exposes multi-views (`result`, `segments`, `regime_coefs`, and `fit`) via `src/output/model_views.jl`.[^src-test-meta][^src-model-views]

# Operations and options

When invoking `test.andrews`, `test.bai-perron`, or `test.hansen-linearity`, `--depvar` is required; `--indepvars` defaults to the remaining columns (excluding `--threshold-var` for `test.hansen-linearity`).

| CLI invocation | Op ID | Flags, defaults, choices & bounds | Role |
|---|---|---|---|
| `frdc test andrews` | [test.andrews](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--depvar` (str, req); `--indepvars` (array_string); `--intercept` (bool, default `true`); `--test` (`supwald\|suplr\|suplm\|expwald\|explr\|explm\|meanwald\|meanlr\|meanlm`, default `supwald`); `--trimming` (float, default `0.15`, `[0, 0.5)`). Forwards `dates`. | O, P |
| `frdc test bai-perron` | [test.bai-perron](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--data` (path, req); `--depvar` (str, req); `--indepvars` (array_string); `--intercept` (bool, default `true`); `--max-breaks` (int, default `5`, `>= 1`); `--trimming` (float, default `0.15`, `[0, 0.5)`); `--criterion` (`bic\|lwz`, default `bic`); `--conf-level` (float, default `0.68`, `(0, 1)`). Forwards `dates`. | O, P |
| `frdc test chow` | [test.chow](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--handle` (handle, req: `RegModel`); `--breaks` (array_int, req: non-empty 1-based indices); `--type` (`breakpoint\|forecast`, default `breakpoint`); `--alpha` (float, default `0.05`, `(0, 1)`) | H, O, P |
| `frdc test cusum` | [test.cusum](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--handle` (handle, req: `RegModel`); `--alpha` (float, default `0.05`, `(0, 1)`) | H, O, P |
| `frdc test cusumsq` | [test.cusumsq](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--handle` (handle, req: `RegModel`); `--alpha` (float, default `0.05`, `(0, 1)`) | H, O, P |
| `frdc test factor-break` | [test.factor-break](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle: `FactorModel`); `--data` (path); `--cols` (array_string); `--n-factors` (int, `>= 1`; required in `--data` mode for `breitung_eickmeier`/`han_inoue`); `--method` (`breitung_eickmeier\|chen_dolado_gonzalo\|han_inoue`, default `breitung_eickmeier`). Forwards `dates` (v2.1.0, `--data` mode; `fm.dates` in `--handle` mode). | H, O, P |
| `frdc test hansen-linearity` | [test.hansen-linearity](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req; >= 3 cols); `--depvar` (str, req); `--indepvars` (array_string); `--threshold-var` (str); `--intercept` (bool, default `true`); `--trim` (float, default `0.15`, `[0, 0.5)`); `--n-boot` (int, default `1000`, `>= 0`). Forwards `rng`. | O, P |
| `frdc test nyblom` | [test.nyblom](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_unitroot_coint.jl) | `--handle` (handle, req: volatility model handle `ARCH\|GARCH\|EGARCH\|GJR-GARCH`) | H, O, P |
| `frdc test star-linearity` | [test.star-linearity](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--col` (str); `--ar-order` (int, req, schema `>= 0`, runtime `>= 1`); `--transition-var` (str); `--delay` (int, default `1`, `>= 1`) | O, P |
| `frdc test symmetry` | [test.symmetry](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: `NARDLModel`) | H, O, P |

# Examples

```bash
# Unknown-date Andrews and Bai-Perron breaks on Danish money demand
frdc test andrews --data :denmark --depvar LRM --indepvars LRY,IBO,IDE --test supwald --trimming 0.15
frdc test bai-perron --data :denmark --depvar LRM --indepvars LRY,IBO,IDE --max-breaks 3 --criterion bic --conf-level 0.68

# Known-date Chow, CUSUM, and CUSUMSQ on an estimated OLS regression handle
frdc estimate regression reg --data :denmark --depvar LRM --indepvars LRY,IBO,IDE --save ols_dk.jld2
frdc test chow --handle ols_dk.jld2 --breaks 28 --type breakpoint
frdc test cusum --handle ols_dk.jld2
frdc test cusumsq --handle ols_dk.jld2

# Nyblom volatility score constancy, factor-loading break, STAR linearity, and NARDL symmetry
frdc estimate timeseries garch --data :nile --garch-order 1 --arch-order 1 --save garch_nile.jld2
frdc test nyblom --handle garch_nile.jld2
frdc estimate multivariate factors --data :denmark --cols LRM,LRY,IBO,IDE --factors 2 --save pca_dk.jld2
frdc test factor-break --handle pca_dk.jld2 --method breitung_eickmeier
frdc test star-linearity --data :gnp_hamilton --ar-order 2 --delay 1
frdc estimate timeseries nardl --data :denmark --dep LRM --indep LRY --ar-order 1 --lag-order 1 --save nardl.jld2
frdc test symmetry --handle nardl.jld2
```

# See also

* [Classical, Break-Robust, Seasonal, Fourier, Long-Memory, and Bubble Unit-Root Tests](unit-root.md) - endogenous-break unit-root tests (`test.za`, `test.adf-2break`, `test.lm-unitroot`).
* [Multivariate GARCH and Nonlinear Time Series](../timeseries/mgarch-nonlinear.md) - threshold and STAR estimators paired with `test.hansen-linearity` and `test.star-linearity`.
* [Volatility Models](../timeseries/volatility.md) - GARCH-family models consumed by `test.nyblom`.
* [Factor Models and QFM](../multivariate/factors.md) - PCA factor extraction feeding `test.factor-break`.

[^src-teststat-ur]: Friedman-cli src/pillars/teststat_unitroot_coint.jl
[^src-teststat-pd]: Friedman-cli src/pillars/teststat_panel_diag.jl
[^src-v220-dates]: Friedman-cli src/pillars/v220_ts_teststat.jl
[^src-test-meta]: Friedman-cli src/output/test_meta.jl
[^src-model-views]: Friedman-cli src/output/model_views.jl
[^test-contracts-ts]: Friedman-cli teststat contract test suite
