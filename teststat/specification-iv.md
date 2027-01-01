---
type: Feature
title: "Wald/LR/LM, Hausman, Weak-Instrument, Overidentification, Pre-Trend, and Distributional Tests"
description: "Nested-model LR/LM and Hausman specification tests, Sargan/Hansen-J/SVAR overidentification, Anderson-Rubin and Staiger-Stock weak-IV checks, Brant and Hausman-IIA discrete tests, DiD pre-trend and negative-weights diagnostics, and classical t, ANOVA, correlation, and equality tests."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl
tags: [teststat, specification, iv, hausman, lr, lm, sargan, hansen-j, weak-instruments, anderson-rubin, pretrend, negative-weights, anova, t-test]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:10Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:22Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:45:34Z", method: "machine-confirmed" }
sources:
  - id: src-teststat-pd
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl
    title: "Friedman-cli src/pillars/teststat_panel_diag.jl"
  - id: src-output-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/views.jl
    title: "Friedman-cli src/output/views.jl"
  - id: src-test-meta
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/test_meta.jl
    title: "Friedman-cli src/output/test_meta.jl"
  - id: test-contracts-ts
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/test/contracts/test_contracts_teststat_full.jl
    title: "Friedman-cli teststat contract test suite"
---

This concept collects the 16 model-comparison, IV/GMM identification, discrete-choice, causal-DiD, and classical distributional tests registered in `src/pillars/teststat_panel_diag.jl`.[^src-teststat-pd] Dual-handle comparisons cover `test.lr` and `test.lm` for nested models and `test.hausman` for FE-vs-RE or PMG-vs-MG specifications (passing `--handle1` and `--handle2`).[^src-teststat-pd][^test-contracts-ts] For endogenous regressions and LP-IV models from [IV, GMM, and Systems](../regression/iv-gmm-systems.md) or [Local Projections](../multivariate/local-projections.md), `test.weak-instruments` applies the Staiger-Stock (1997) rule-of-thumb first-stage $F$ threshold (default `10.0`, **not** tabulated Stock-Yogo critical values; from `--handle` or raw `--f-stats`), `test.anderson-rubin` provides weak-IV-robust inference on `--beta0`, `test.sargan` extracts stored Sargan statistics on `RegModel`/`PanelIVModel` or computes horizon-specific LP-IV tests (`--horizon`, `--response`), `test.hansen-j` evaluates GMM/SMM/PVAR overidentification, and `test.overidentification` tests structural SVAR/SVEC/ICA handles (with optional `--var-handle` and `--restrictions`).[^src-teststat-pd][^src-test-meta][^test-contracts-ts] In `frdc v2.1.2`, envelopes attach structured `meta.test_metadata` across these tests (`test.weak-instruments` emits `cv_method = "staiger_stock_rule_of_thumb"`, `pvalue_method = "none"`, and `threshold`, alongside `AndersonRubinTest`, `HansenJTestResult`, `BrantTestResult`, `HausmanIIAResult`, `PretrendTestResult`, `LRTestResult`, `LMTestResult`, `EqualityTestResult`, and `CorTestResult`).[^src-test-meta]

Discrete-choice and causal-inference specification checks guard key identifying assumptions: `test.brant` checks parallel-lines proportionality on `OrderedLogitModel` (preserving `"result"` alongside the generic struct views `"test"`, `"per_variable"`, `"binary_coefs"`, and `"summary"` via `_STRUCT_MULTI_VIEW_TYPES` in `src/output/views.jl`), `test.hausman-iia` tests independence of irrelevant alternatives on `MLogitModel` (requiring `--clusters` whenever the fitted model used clustered SEs, or failing with `spec/invalid`), `test.pretrend` runs joint pre-treatment parallel-trends tests on DiD/LP-DiD handles from [Causal DiD and RDD](../regression/causal-did-rdd.md), and `test.negative-weights` computes de Chaisemartin-D'Haultfœuille TWFE weights directly from panel `--data` and `--treatment`.[^src-teststat-pd][^src-output-views][^test-contracts-ts] In `frdc` v2.1.1, `test.anderson-rubin` adds `twoway` and `driscoll_kraay` to `--cov-type` choices (for `PanelIVModel` handles), and 14 of the 16 ops set `supports_plot = true` (`H, O, P` or `O, P`); only `test.sargan` and `test.weak-instruments` set `produces_handle = false` and `supports_plot = false` (`H`).[^src-teststat-pd]

Four classical data-level tests complete the group: `test.t` (one-sample, two-column within one file, or two-file with `--data2` and optional `--paired`), `test.cor` (`pearson`, `spearman`, or `kendall`), `test.anova` (classical or Welch `--no-equal-var`), and `test.equality` (13 parametric and nonparametric location/scale tests including `mann_whitney`, `wilcoxon`, `kruskal_wallis`, `levene`, `brown_forsythe`, `bartlett`, and `siegel_tukey`).[^src-teststat-pd] `test.anova` and `test.equality` strictly reject missing, non-numeric, or non-finite values with `data/validation`; run `data.dropna` from [Data Wrangling](../data/wrangling.md) before grouped testing.[^src-teststat-pd][^test-contracts-ts]

# Operations and options

All 16 ops use `--kebab-case` long flags; 14 ops set `supports_plot = true` (`test.sargan` and `test.weak-instruments` are `H`-only). For `test.t` and `test.cor`, pass `--col2` for a second column in `--data` or combine `--data2` with `--col2` for a second source.

| CLI invocation | Op ID | Flags, defaults, choices & bounds | Role |
|---|---|---|---|
| `frdc test anderson-rubin` | [test.anderson-rubin](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: IV model); `--beta0` (array_float, req); `--cov-type` (`ols\|hc0\|hc1\|hc2\|hc3\|cluster\|twoway\|driscoll_kraay`); `--clusters` (array_int) | H, O, P |
| `frdc test anova` | [test.anova](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--value-col` (str); `--group-col` (str); `--equal-var` (bool, default `true`) | O, P |
| `frdc test brant` | [test.brant](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: `OrderedLogitModel`) | H, O, P |
| `frdc test cor` | [test.cor](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--col1` (str); `--col2` (str); `--data2` (path); `--method` (`pearson\|spearman\|kendall`, default `pearson`); `--alpha` (float, default `0.05`, `(0, 1)`); `--conf-level` (float, `(0, 1)`) | O, P |
| `frdc test equality` | [test.equality](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--value-col` (str); `--group-col` (str); `--test` (`t\|ttest\|anova\|mann_whitney\|wilcoxon\|kruskal_wallis\|van_der_waerden\|median\|f\|bartlett\|levene\|brown_forsythe\|siegel_tukey`, req); `--equal-var` (bool, default `true`); `--mu` (float, default `0.0`); `--alpha` (float, default `0.05`, `(0, 1)`) | O, P |
| `frdc test hansen-j` | [test.hansen-j](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: GMM/SMM/PVAR model) | H, O, P |
| `frdc test hausman` | [test.hausman](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle1` (handle, req: FE or PMG); `--handle2` (handle, req: RE or MG) | H, O, P |
| `frdc test hausman-iia` | [test.hausman-iia](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: `MLogitModel`); `--omit-category` (int, req); `--clusters` (array_int; required for clustered models) | H, O, P |
| `frdc test lm` | [test.lm](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle1` (handle, req: restricted model); `--handle2` (handle, req: unrestricted model) | H, O, P |
| `frdc test lr` | [test.lr](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle1` (handle, req: restricted model); `--handle2` (handle, req: unrestricted model) | H, O, P |
| `frdc test negative-weights` | [test.negative-weights](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req: `PanelData`); `--id-col`, `--time-col`, `--cohort-col` (str); `--treatment` (str, req) | O, P |
| `frdc test overidentification` | [test.overidentification](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: SVAR/ICA/non-Gaussian ID handle); `--var-handle` (handle: parent `VARModel`); `--restrictions` (json 2D matrix); `--n-boot` (int, default `999`, `>= 0`). Forwards `rng`. | H, O, P |
| `frdc test pretrend` | [test.pretrend](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: DiD or LP-DiD result handle) | H, O, P |
| `frdc test sargan` | [test.sargan](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle, req: IV `RegModel`, `PanelIVModel`, or `LPIVModel`); `--horizon` (int, default `0`, `>= 0`); `--response` (int: 1-based LP-IV response index) | H |
| `frdc test t` | [test.t](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--data` (path, req); `--col1` (str); `--col2` (str); `--data2` (path); `--mu` (float, default `0.0`); `--paired` (bool, default `false`); `--equal-var` (bool, default `true`) | O, P |
| `frdc test weak-instruments` | [test.weak-instruments](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/teststat_panel_diag.jl) | `--handle` (handle: `LPIVModel` or IV `RegModel`); `--f-stats` (array_float); `--threshold` (float, default `10.0`, `> 0`: Staiger-Stock rule-of-thumb F, not Stock-Yogo CVs) | H |

# Examples

```bash
# Nested VAR LM/LR comparison and FE-vs-RE Hausman specification test
frdc estimate multivariate var --data :denmark --cols LRM,LRY,IBO,IDE --lags 1 --save v1.jld2
frdc estimate multivariate var --data :denmark --cols LRM,LRY,IBO,IDE --lags 2 --save v2.jld2
frdc test lm --handle1 v1.jld2 --handle2 v2.jld2
frdc test lr --handle1 v1.jld2 --handle2 v2.jld2
frdc estimate regression panel-reg --data :grunfeld --depvar invest --indepvars value,capital --model fe --save p_fe.jld2
frdc estimate regression panel-reg --data :grunfeld --depvar invest --indepvars value,capital --model re --save p_re.jld2
frdc test hausman --handle1 p_fe.jld2 --handle2 p_re.jld2

# IV identification checks on Mroz working women (dropna keeps rows with observed lwage) + direct F-stat check
frdc data dropna --handle :mroz --vars lwage,exper,expersq,educ,motheduc,fatheduc --save mroz_w.jld2
frdc estimate regression iv --data mroz_w.jld2 --depvar lwage --exog exper,expersq --endog educ --instruments motheduc,fatheduc --save iv.jld2
frdc test sargan --handle iv.jld2
frdc test weak-instruments --handle iv.jld2 --threshold 10.0
frdc test weak-instruments --f-stats 15.2,4.1 --threshold 10.0
frdc test anderson-rubin --handle iv.jld2 --beta0 0.08

# Classical correlation, t-test, ANOVA, and nonparametric group equality
frdc test cor --data :stackloss --col1 stack.loss --col2 Air.Flow --method spearman
frdc test t --data :nile --mu 900.0
frdc test anova --data :mroz --value-col educ --group-col inlf --no-equal-var
frdc test equality --data :mroz --value-col educ --group-col inlf --test mann_whitney
```

# See also

* [IV, GMM, and Systems](../regression/iv-gmm-systems.md) - 2SLS/LIML/GMM/SMM estimation paired with `test.sargan`, `test.hansen-j`, `test.anderson-rubin`, and `test.weak-instruments`.
* [Causal DiD and RDD](../regression/causal-did-rdd.md) - staggered DiD and LP-DiD workflows feeding `test.pretrend` and `test.negative-weights`.
* [Discrete-Choice and Count Models](../regression/discrete-count.md) - `estimate.regression.ologit` (`test.brant`) and `estimate.regression.mlogit` (`test.hausman-iia`).
* [First- and Second-Generation Panel Unit-Root, Cointegration, CD, and Hausman/AR Specification Tests](panel-tests.md) - panel residual, CD, and Arellano-Bond AR tests.

[^src-teststat-pd]: Friedman-cli src/pillars/teststat_panel_diag.jl
[^src-output-views]: Friedman-cli src/output/views.jl
[^src-test-meta]: Friedman-cli src/output/test_meta.jl
[^test-contracts-ts]: Friedman-cli teststat contract test suite
