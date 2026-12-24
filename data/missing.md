---
type: Feature
title: "Missing-Data Diagnostics, Single Imputation, and Rubin Multiple Imputation"
description: "Missingness pattern diagnostics, Little's MCAR EM test, twenty-seven single-imputation algorithms, nine Rubin-compatible multiple-imputation generators, Barnard-Rubin pooling, and pooled multivariate Wald D1 testing."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/data_imputation.jl
tags: [data, missing-data, imputation, multiple-imputation, mcar, rubin-rules]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:20:00Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
sources:
  - id: src-data-imputation
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/data_imputation.jl
    title: "Friedman-cli src/pillars/data_imputation.jl source"
  - id: src-v220-teststat
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/v220_ts_teststat.jl
    title: "Friedman-cli src/pillars/v220_ts_teststat.jl source"
  - id: ref-ops-index
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/docs/src/reference/ops-index.md
    title: "Friedman-cli Operation Index reference"
  - id: doc-agent-contract
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/docs/src/agent-contract.md
    title: "Friedman-cli Agent Contract guide"
---

Missing-data workflows begin with `data.diagnose-missing` (tabulating missingness patterns, leading/interior/trailing gap counts, and co-missing matrices) and `test.mcar`, which runs Little's (1988) EM chi-squared test for Missing Completely at Random using either `--data` or its alias `--handle` (passing both throws `usage/conflicting-options`).[^src-data-imputation][^src-v220-teststat] This complements endpoint diagnostics in [mixed-frequency alignment](frequency.md) and extreme-value blanking via [outlier cleaning](outliers.md) before selecting an imputation regime.[^ref-ops-index]

`data.impute` dispatches across `auto` plus 27 single-imputation algorithms spanning seven families: carry-forward and interpolation (`locf`, `nocb`, `linear`, `pchip`, `cubic_spline`, `akima`), moving windows (`moving_median`, `moving_mean`), Kalman state-space smoothers (`kalman_level`, `kalman_trend`, `kalman_bsm`, `kalman_arima`), dynamic/static factor models (`dfm`, `em_pca`, `gdfm`, `fhlz`), summary and donor methods (`mean`, `median`, `group_mean`, `group_median`, `hot_deck`), multivariate/chained-equation methods (`knn`, `em_mvn`, `pmm`, `mice`), and matrix completion (`panel_em_pca`, `mc_nnm`).[^src-data-imputation] Passing `--return-result` emits an `ImputationResult` diagnostic bundle instead of the imputed container, `--preserve-domain` keeps binary and positivity constraints intact, and `--extra` accepts a strictly allowlisted JSON object containing any of 15 method-specific kwargs (`window`, `s`, `seasonal`, `order`, `p`, `d`, `q`, `groups`, `bandwidth`, `p_max`, `n_perm`, `n_lags_proj`, `max_iter`, `tol`, `mice_continuous`).[^src-data-imputation]

For valid post-imputation uncertainty quantification, `data.impute-multiple` generates `M >= 2` completed datasets (default `20`, `--threaded false` by default for memory safety) using `auto` or one of 9 Rubin-compatible methods (`mice`, `pmm`, `em_mvn`, `dfm`, `kalman_trend`, `kalman_bsm`, `kalman_arima`, `mc_nnm_boot`, `hot_deck`).[^src-data-imputation][^doc-agent-contract] Note that both `data.impute` and `data.impute-multiple` declare an op-level `--seed` flag shadowing the global `--seed`. After fitting the target estimator on each completed dataset (commonly orchestrated via [DAG runs](../infrastructure/dag-sweeps.md)), `data.pool-mi` combines `>= 2` fitted model handles via Rubin's rules and Barnard-Rubin degrees of freedom into a `MIPooledModel`, which `test.wald-mi` then tests using the Li-Raghunathan-Rubin (1991) multivariate Wald $D_1$ statistic—accepting either `--indices` or `--restriction-matrix` (mutually exclusive; `--restriction-rhs` is permitted only with `--restriction-matrix`).[^src-data-imputation][^src-v220-teststat]

# Operations and options

| Operation | CLI Command | Options (type, req/opt, default, choices/bounds) | Handle / Plot |
|---|---|---|---|
| [data.diagnose-missing](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/data_imputation.jl) | `frdc data diagnose-missing` | `--handle` (`handle`, req); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). Upstream: `diagnose_missing`. | Accepts/produces handle; plot supported. |
| [data.impute](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/data_imputation.jl) | `frdc data impute` | `--handle` (`handle`, req); `--method` (`symbol`, opt, `"auto"`, `auto` + 27 methods listed above); `--vars` (`array_string`, opt); `--max-gap` (`int`, opt, `>= 1`); `--fill-edges` (`bool`, opt, `false`); `--preserve-domain` (`bool`, opt, `true`); `--return-result` (`bool`, opt, `false`); `--factors` (`int`, opt, `>= 1`); `--neighbors` (`int`, opt, `5`, `>= 1`); `--k-donors` (`int`, opt, `5`, `>= 1`); `--max-cycles` (`int`, opt, `10`, `>= 1`); `--lambda` (`float`, opt, `>= 0`); `--tcode-transform` (`bool`, opt, `true`); `--seed` (`int`, opt, `>= 0`); `--extra` (`json`, opt, 15 allowlisted keys); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). | Accepts/produces handle; plot supported. |
| [data.impute-multiple](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/data_imputation.jl) | `frdc data impute-multiple` | `--handle` (`handle`, req); `--n-imputations` (`int`, opt, `20`, `>= 2`); `--method` (`symbol`, opt, `"auto"`, `auto`/`mice`/`pmm`/`em_mvn`/`dfm`/`kalman_trend`/`kalman_bsm`/`kalman_arima`/`mc_nnm_boot`/`hot_deck`); `--vars` (`array_string`, opt); `--max-cycles` (`int`, opt, `10`, `>= 1`); `--k-donors` (`int`, opt, `5`, `>= 1`); `--continuous-method` (`symbol`, opt, `"pmm"`, `pmm`/`bayes_linear`); `--preserve-domain` (`bool`, opt, `true`); `--factors` (`int`, opt, `>= 1`); `--lags` (`int`, opt, `>= 1`); `--lambda` (`float`, opt, `>= 0`); `--tcode-transform` (`bool`, opt, `true`); `--fill-edges` (`bool`, opt, `true`); `--max-gap` (`int`, opt, `>= 1`); `--seasonal-period` (`int`, opt, `>= 2`); `--seasonal` (`symbol`, opt, `"dummy"`, `dummy`/`trigonometric`); `--p-ar` (`int`, opt, `1`, `>= 0`); `--d-ar` (`int`, opt, `1`, `>= 0`); `--q-ar` (`int`, opt, `0`, `>= 0`); `--seed` (`int`, opt, `>= 0`); `--threaded` (`bool`, opt, `false`); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). | Accepts/produces handle; no plot. |
| [data.pool-mi](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/data_imputation.jl) | `frdc data pool-mi` | `--handles` (`array_string`, req, `>= 2` fitted model handles); `--conf-level` (`float`, opt, `(0, 1)`); `--dof-complete` (`float`, opt, `> 0`); `--method` (`symbol`, opt, `"custom"`). Upstream: `pool_mi`. | Accepts/produces handle; no plot. |
| [test.mcar](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/v220_ts_teststat.jl) | `frdc test mcar` | `--data` (`handle`, opt) or `--handle` (`handle`, opt; mutually exclusive, one required); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`); `--max-iter` (`int`, opt, `500`, `>= 1`); `--tol` (`float`, opt, `1e-8`, `> 0`); `--ridge` (`float`, opt, `1e-8`, `>= 0`). Upstream: `test_mcar`. | Accepts/produces handle; no plot. |
| [test.wald-mi](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/v220_ts_teststat.jl) | `frdc test wald-mi` | `--handle` (`handle`, req, `MIPooledModel`); `--indices` (`array_int`, opt, 1-based zero-test indices); `--restriction-matrix` (`json`, opt, 2D `k x K` matrix `R`; mutually exclusive with `--indices`); `--restriction-rhs` (`array_float`, opt, length-`k` vector `r`, valid only with `--restriction-matrix`). Upstream: `test_wald_mi`. | Accepts/produces handle; no plot. |

# Examples

```bash
# Diagnose missingness and test Little's MCAR hypothesis on FRED-MD
frdc data diagnose-missing --handle :fred_md
frdc test mcar --data :fred_md --max-iter 500 --tol 1e-8

# Single imputation via dynamic factor model (preserving domain bounds)
frdc --save fred_imp.jld2 data impute --handle :fred_md --method dfm \
  --factors 4 --fill-edges --tcode-transform --seed 7

# Generate M=5 multiple imputations, pool M fitted model handles, and test joint H0
frdc --save mi_sets.jld2 data impute-multiple --handle :fred_md --method mice \
  --n-imputations 5 --continuous-method pmm --seed 11
frdc --save pooled.jld2 data pool-mi --handles m1.jld2,m2.jld2,m3.jld2 --conf-level 0.95
frdc test wald-mi --handle pooled.jld2 --indices 2,3
```

# See also

* [Outlier Diagnostics, Winsorization, Trimming, and Automated Cleaning](outliers.md) - mask extreme observations to `NaN` before imputation.
* [Mixed-Frequency Aggregation, Disaggregation, and Ragged-Edge Alignment](frequency.md) - inspect leading/trailing missingness before selecting `dfm` or `kalman_*`.
* [Dynamic Factor Models and Real-Time Nowcasting](../multivariate/nowcast.md) - EM Kalman factor smoothing for ragged-edge macroeconomic panels.
* [DAG Orchestration and Parameter Sweeps](../infrastructure/dag-sweeps.md) - automate fitting and pooling across `M` multiply imputed datasets.
* [Diagnostics and Residual Tests](../teststat/diagnostics.md) - complementary regression and series diagnostic tests.

[^src-data-imputation]: Friedman-cli src/pillars/data_imputation.jl source
[^src-v220-teststat]: Friedman-cli src/pillars/v220_ts_teststat.jl source
[^ref-ops-index]: Friedman-cli Operation Index reference
[^doc-agent-contract]: Friedman-cli Agent Contract guide
