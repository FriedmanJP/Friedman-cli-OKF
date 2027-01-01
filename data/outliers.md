---
type: Feature
title: "Outlier Diagnostics, Winsorization, Trimming, and Automated Cleaning"
description: "IQR, MAD, and z-score outlier detection, four-action automated remediation, weighted quantile winsorization, and NaN or row-drop trimming across time-series, panel, and cross-sectional containers."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_imputation.jl
tags: [data, outliers, winsorize, trimming, cleaning, diagnostics]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:34:43Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:02Z", method: "machine-confirmed" }
sources:
  - id: src-data-imputation
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_imputation.jl
    title: "Friedman-cli src/pillars/data_imputation.jl source"
  - id: ref-ops-index
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/ops-index.md
    title: "Friedman-cli Operation Index reference"
  - id: src-bounds
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/registry/bounds.jl
    title: "Friedman-cli src/registry/bounds.jl source"
  - id: src-envelope
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/envelope.jl
    title: "Friedman-cli src/output/envelope.jl source"
  - id: src-error-policy
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/error_policy.jl
    title: "Friedman-cli src/output/error_policy.jl source"
---

Robust extreme-value handling in `src/pillars/data_imputation.jl` separates inspection (`data.outliers`) from immutable remediation (`data.clean-outliers`, `data.winsorize`, `data.trim`) across `TimeSeriesData`, `PanelData`, and `CrossSectionData` containers.[^src-data-imputation] `data.outliers` evaluates interquartile range (`iqr`, matching McCracken-Ng screening at the default `--threshold 10`), median absolute deviation (`mad`), or standardized `zscore` fences and returns an `OutlierDiagnostic` handle without altering observations; `data.clean-outliers` reuses the exact same detection criteria and replaces flagged points with `nan` (for downstream [missing-data imputation](missing.md)), fence-`clip`, global `median`, or rolling `local_median` (controlled by `--window`, default `5`).[^src-data-imputation][^ref-ops-index]

Tail-quantile capping and truncation are exposed through `data.winsorize` and `data.trim`, both supporting optional non-negative observation `--weights` and enforcing `0 <= lower < upper <= 1` (default `0.01` and `0.99`), throwing `usage/out-of-range` whenever the bounds are inverted or degenerate.[^src-data-imputation] `data.winsorize` clamps observations outside the tail quantiles to the boundary values, whereas `data.trim` replaces out-of-range cells with `NaN` by default or deletes offending rows entirely when `--drop-rows` is passed.[^src-data-imputation]

All four operations protect binary `{0, 1}` indicator columns by default (`--skip-binary`) so treatment or recession dummies are never corrupted by low-variance fences, and accept `--by-group` or `--by-time` to compute thresholds or tail quantiles separately within each panel entity or calendar period on `PanelData` before feeding [factor models](../multivariate/factors.md) or [robust regression](../regression/censored-robust.md).[^src-data-imputation] In `frdc` v2.1.2, all four ops accept `--data` as a seamless alias for `--handle` (passing both throws `usage/conflicting-options`, exit `2`, `retryable = false`, `fixable_by_args = true`, with `[{"op": "remove", "path": "/params/data"}]`, `#451`), `NaN`-masked cells from `--action nan` or `data.trim` serialize as RFC 8259 `null` with a 0-based `nonfinite` map (`#452`), and `usage/out-of-range` reports `retryable = false, fixable_by_args = true` (`#453`).[^src-bounds][^src-envelope][^src-error-policy]

# Operations and options

| Operation | CLI Command | Options (type, req/opt, default, choices/bounds) | Handle / Plot |
|---|---|---|---|
| [data.clean-outliers](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_imputation.jl) | `frdc data clean-outliers` | `--handle` (`handle`, req); `--method` (`symbol`, opt, `"iqr"`, `iqr`/`mad`/`zscore`); `--threshold` (`float`, opt, `10`, `> 0`); `--action` (`symbol`, opt, `"nan"`, `nan`/`clip`/`median`/`local_median`); `--window` (`int`, opt, `5`, `>= 1`); `--skip-binary` (`bool`, opt, `true`); `--by-group` (`bool`, opt, `false`); `--by-time` (`bool`, opt, `false`); `--vars` (`array_string`, opt); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). | Accepts/produces handle; plot supported. |
| [data.outliers](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_imputation.jl) | `frdc data outliers` | `--handle` (`handle`, req); `--method` (`symbol`, opt, `"iqr"`, `iqr`/`mad`/`zscore`); `--threshold` (`float`, opt, `10`, `> 0`); `--skip-binary` (`bool`, opt, `true`); `--by-group` (`bool`, opt, `false`); `--by-time` (`bool`, opt, `false`); `--vars` (`array_string`, opt); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). Upstream: `detect_outliers`. | Accepts/produces handle; no plot. |
| [data.trim](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_imputation.jl) | `frdc data trim` | `--handle` (`handle`, req); `--lower` (`float`, opt, `0.01`, `[0, 1)`); `--upper` (`float`, opt, `0.99`, `(0, 1]`, `lower < upper`); `--by-group` (`bool`, opt, `false`); `--by-time` (`bool`, opt, `false`); `--weights` (`array_float`, opt); `--skip-binary` (`bool`, opt, `true`); `--vars` (`array_string`, opt); `--drop-rows` (`bool`, opt, `false`); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). | Accepts/produces handle; plot supported. |
| [data.winsorize](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_imputation.jl) | `frdc data winsorize` | `--handle` (`handle`, req); `--lower` (`float`, opt, `0.01`, `[0, 1)`); `--upper` (`float`, opt, `0.99`, `(0, 1]`, `lower < upper`); `--by-group` (`bool`, opt, `false`); `--by-time` (`bool`, opt, `false`); `--weights` (`array_float`, opt); `--skip-binary` (`bool`, opt, `true`); `--vars` (`array_string`, opt); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). | Accepts/produces handle; plot supported. |

# Examples

```bash
# Detect extreme observations in FRED-MD and replace them with NaN prior to imputation
frdc data outliers --handle :fred_md --method iqr --threshold 10
frdc --save fred_no_out.jld2 data clean-outliers --handle :fred_md \
  --method iqr --threshold 10 --action nan

# Group-wise panel winsorization and cross-sectional tail trimming
frdc --save grun_win.jld2 data winsorize --handle :grunfeld --lower 0.02 --upper 0.98 --by-group
frdc --save mroz_trim.jld2 data trim --handle :mroz --kind cross-section \
  --lower 0.01 --upper 0.99 --drop-rows
```

# See also

* [Missing-Data Diagnostics, Single Imputation, and Rubin Multiple Imputation](missing.md) - impute `NaN` cells produced by `data.clean-outliers --action nan` or `data.trim`.
* [Container Inspection, Validation, Filtering, and Feature Engineering](wrangling.md) - baseline finiteness diagnostics and column screening.
* [Factor Models and Principal Components](../multivariate/factors.md) - screen large macro panels for extreme outliers before PCA/DFM extraction.
* [Censored, Quantile, and Robust Regression](../regression/censored-robust.md) - Huber/Tukey/LAD alternatives that downweight extremes inside estimation.

[^src-data-imputation]: Friedman-cli src/pillars/data_imputation.jl source
[^ref-ops-index]: Friedman-cli Operation Index reference
[^src-bounds]: Friedman-cli src/registry/bounds.jl source
[^src-envelope]: Friedman-cli src/output/envelope.jl source
[^src-error-policy]: Friedman-cli src/output/error_policy.jl source
