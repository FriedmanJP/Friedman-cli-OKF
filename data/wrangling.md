---
type: Feature
title: "Container Inspection, Validation, Filtering, and Feature Engineering"
description: "Descriptive profiling, finiteness diagnostics, remediation, declarative row and variable subsetting, dummy and polynomial expansion, quantile binning, and cross-sectional weights and labels."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_ergonomics.jl
tags: [data, wrangling, diagnostics, subsetting, feature-engineering, cross-section]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:34:43Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:02Z", method: "machine-confirmed" }
sources:
  - id: src-data
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl
    title: "Friedman-cli src/pillars/data.jl source"
  - id: src-data-ergonomics
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_ergonomics.jl
    title: "Friedman-cli src/pillars/data_ergonomics.jl source"
  - id: ref-ops-index
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/ops-index.md
    title: "Friedman-cli Operation Index reference"
  - id: doc-agent-contract
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/agent-contract.md
    title: "Friedman-cli Agent Contract guide"
  - id: src-bounds
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/registry/bounds.jl
    title: "Friedman-cli src/registry/bounds.jl source"
  - id: src-envelope
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/envelope.jl
    title: "Friedman-cli src/output/envelope.jl source"
  - id: src-parser
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/cli/parser.jl
    title: "Friedman-cli src/cli/parser.jl source"
---

After [loading or simulating](io.md) a container, `data.describe` and `data.diagnose` audit distributional moments and structural defects (NaN/Inf counts, constant columns, and short-series warnings) without mutating source handles.[^src-data] When simple remediation suffices before estimation, `data.fix` combines `listwise` deletion, linear `interpolate`, or `mean` imputation with optional constant-column removal (`--drop-constant`) and binary `{0, 1}` preservation (`--preserve-binary`).[^src-data][^doc-agent-contract] For stricter non-finite row pruning, both `data.dropna` (`src/pillars/data.jl`, wrapping `dropna`) and `data.drop-missing` (`src/pillars/data_ergonomics.jl`, wrapping `drop_missing`) return immutable copies dropping rows with `NaN` or `Inf` across all or `--vars`-selected columns; reserve richer statistical cleaning and Rubin pooling for [outlier cleaning](outliers.md) and [missing-data imputation](missing.md).[^src-data][^src-data-ergonomics]

Immutable slicing and renaming utilities avoid dynamic expression evaluation across container types: `data.keeprows` selects 1-based `--rows` or `--start-row`/`--end-row` slices, `data.keep-vars` and `data.drop-vars` project or drop columns by name or 1-based index, `data.rename-vars` accepts either a full `--names` vector or an old-to-new JSON `--mapping`, and `data.subset` declaratively filters row indices, `--row-range`, date/period windows (`--start-date`/`--end-date`), panel `--entities`, and `--vars` in one pass.[^src-data][^src-data-ergonomics][^ref-ops-index] Remember that op-level `--vars` on these commands shadows the global `--vars` output slicer; pass global column slicing as `--slice-vars` or place global flags before the op name.[^doc-agent-contract]

Feature-engineering and metadata helpers prepare design matrices directly for [linear/penalized](../regression/linear-penalized.md), [discrete-choice](../regression/discrete-count.md), and [panel](../regression/panel.md) estimators: `data.add-interactions` multiplies variable pairs (optionally `--center` and `--weighted` on `CrossSectionData`), `data.add-polynomials` appends raw or orthogonal degree `2..degree` bases, `data.encode-dummies` one-hot encodes `CrossSectionData` or `PanelData` columns with `--drop-first` or explicit `--ref` levels, `data.bin-quantiles` assigns quantile bin indices or weighted midpoints (optionally grouped `--by time|group` on panels), and `data.set-labels` / `data.set-weights` attach or clear observation metadata exclusively on `CrossSectionData`.[^src-data-ergonomics] In `frdc` v2.1.2, all 16 ops here accept `--data` as a seamless alias for `--handle` (part of the **59** handle-taking `data.*` ops; passing both throws `usage/conflicting-options`, exit `2`, `retryable = false`, `fixable_by_args = true`, with `[{"op": "remove", "path": "/params/data"}]`, `#451`), non-finite cells serialize as RFC 8259 `null` with a 0-based `nonfinite` map (`#452`), and `frdc data list` returns `usage/unknown-command` (`retryable = false`, `fixable_by_args = true`) ranking `data.example --list` #1 (`#453`).[^src-bounds][^src-envelope][^src-parser]

# Operations and options

| Operation | CLI Command | Options (type, req/opt, default, choices/bounds) | Handle / Plot |
|---|---|---|---|
| [data.add-interactions](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_ergonomics.jl) | `frdc data add-interactions` | `--handle` (`handle`, req); `--pairs` (`json`, req, e.g. `[["x1","x2"]]` or `["x1:x2"]`); `--center` (`bool`, opt, `false`); `--weighted` (`bool`, opt, `true`); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). | Accepts/produces handle; plot supported. |
| [data.add-polynomials](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_ergonomics.jl) | `frdc data add-polynomials` | `--handle` (`handle`, req); `--vars` (`array_string`, req); `--degree` (`int`, opt, `2`, `>= 2`); `--orthogonal` (`bool`, opt, `false`); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). | Accepts/produces handle; plot supported. |
| [data.bin-quantiles](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_ergonomics.jl) | `frdc data bin-quantiles` | `--handle` (`handle`, req, `CrossSectionData`/`PanelData`); `--var` (`string`, req); `--n-bins` (`int`, opt, `5`, `>= 2`); `--by` (`symbol`, opt, `time`/`group`); `--weights` (`array_float`, opt); `--labels` (`symbol`, opt, `"index"`, `index`/`midpoint`); `--name` (`string`, opt); `--kind` (`string`, opt, `"cross-section"`, `cross-section`/`panel`). | Accepts/produces handle; plot supported. |
| [data.describe](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl) | `frdc data describe` | `--handle` (`handle`, req); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). Upstream: `describe_data`. | Accepts/produces handle; no plot. |
| [data.diagnose](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl) | `frdc data diagnose` | `--handle` (`handle`, req); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). Upstream: `diagnose`. | Accepts/produces handle; no plot. |
| [data.drop-missing](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_ergonomics.jl) | `frdc data drop-missing` | `--handle` (`handle`, req); `--vars` (`array_string`, opt); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). Upstream: `drop_missing`. | Accepts/produces handle; plot supported. |
| [data.drop-vars](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_ergonomics.jl) | `frdc data drop-vars` | `--handle` (`handle`, req); `--vars` (`array_string`, req); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). Upstream: `drop_vars`. | Accepts/produces handle; plot supported. |
| [data.dropna](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl) | `frdc data dropna` | `--handle` (`handle`, req); `--vars` (`array_string`, opt); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). Upstream: `dropna`. | Accepts/produces handle; plot supported. |
| [data.encode-dummies](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_ergonomics.jl) | `frdc data encode-dummies` | `--handle` (`handle`, req, `CrossSectionData`/`PanelData`); `--cols` (`array_string`, req); `--drop-first` (`bool`, opt, `true`); `--ref` (`string`, opt, reference level or JSON map); `--prefix` (`bool`, opt, `true`); `--keep-original` (`bool`, opt, `false`); `--kind` (`string`, opt, `"cross-section"`, `cross-section`/`panel`). | Accepts/produces handle; plot supported. |
| [data.fix](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl) | `frdc data fix` | `--handle` (`handle`, req); `--method` (`symbol`, opt, `"listwise"`, `listwise`/`interpolate`/`mean`); `--drop-constant` (`bool`, opt, `true`); `--preserve-binary` (`bool`, opt, `true`); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). | Accepts/produces handle; plot supported. |
| [data.keep-vars](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_ergonomics.jl) | `frdc data keep-vars` | `--handle` (`handle`, req); `--vars` (`array_string`, req); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). Upstream: `keep_vars`. | Accepts/produces handle; plot supported. |
| [data.keeprows](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl) | `frdc data keeprows` | `--handle` (`handle`, req); `--rows` (`array_int`, opt, indices or `'1:50'`); `--start-row` (`int`, opt, 1-based); `--end-row` (`int`, opt, 1-based); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). | Accepts/produces handle; plot supported. |
| [data.rename-vars](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_ergonomics.jl) | `frdc data rename-vars` | `--handle` (`handle`, req); `--names` (`array_string`, opt, full vector matching `n_vars`); `--mapping` (`json`, opt, old-to-new map); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). | Accepts/produces handle; plot supported. |
| [data.set-labels](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_ergonomics.jl) | `frdc data set-labels` | `--handle` (`handle`, req, `CrossSectionData`); `--labels` (`array_string`, req, length `N_obs` or empty array to clear). Upstream: `with_obs_labels`. | Accepts/produces handle; plot supported. |
| [data.set-weights](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_ergonomics.jl) | `frdc data set-weights` | `--handle` (`handle`, req, `CrossSectionData`); `--weights` (`array_float`, opt, non-negative finite length `N_obs`); `--clear` (`bool`, opt, `false`). Upstream: `with_weights`. | Accepts/produces handle; plot supported. |
| [data.subset](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_ergonomics.jl) | `frdc data subset` | `--handle` (`handle`, req); `--rows` (`array_int`, opt, e.g. `'1:25'`); `--row-range` (`array_int`, opt, `[start, end]`); `--start-date` (`string`, opt); `--end-date` (`string`, opt); `--entities` (`array_string`, opt, panel entity names/indices); `--vars` (`array_string`, opt); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`). | Accepts/produces handle; plot supported. |

# Examples

```bash
# Audit :mp_shocks and keep a clean three-variable monetary VAR subset
frdc data describe --handle :mp_shocks
frdc data diagnose --handle :mp_shocks
frdc --save us_mp.jld2 data subset --handle :mp_shocks --vars ygap,infl,ffr
frdc --save us_mp_clean.jld2 data drop-missing --handle us_mp.jld2

# Slice a panel window, rename columns, and engineer polynomial/interaction terms
frdc --save grun_sub.jld2 data subset --handle :grunfeld --entities 1,2,3 --start-date 1935 --end-date 1950
frdc --save mroz_poly.jld2 data add-polynomials --handle :mroz --vars educ,exper --degree 2 --orthogonal
frdc --save mroz_int.jld2 data add-interactions --handle mroz_poly.jld2 --pairs '[["educ","exper"]]' --center
```

# See also

* [Dataset Loading, Export, Simulation, and Analytic Truths](io.md) - load raw files or bundled `:example` containers before wrangling.
* [Stationarity Codes, Reversible Transforms, and Rolling Operators](transforms.md) - apply FRED tcodes and reversible scaling after column selection.
* [Longitudinal Panel Balancing, Projections, Collapse, and Event-Time Builders](panel-ops.md) - within/between/FOD projections and event-time builders on `PanelData`.
* [Missing-Data Diagnostics, Single Imputation, and Rubin Multiple Imputation](missing.md) - statistical imputation when listwise deletion loses too much sample.
* [Linear, Penalized, and Diagnostic Regression](../regression/linear-penalized.md) - consume dummy-, polynomial-, and weight-augmented `CrossSectionData`.

[^src-data]: Friedman-cli src/pillars/data.jl source
[^src-data-ergonomics]: Friedman-cli src/pillars/data_ergonomics.jl source
[^ref-ops-index]: Friedman-cli Operation Index reference
[^doc-agent-contract]: Friedman-cli Agent Contract guide
[^src-bounds]: Friedman-cli src/registry/bounds.jl source
[^src-envelope]: Friedman-cli src/output/envelope.jl source
[^src-parser]: Friedman-cli src/cli/parser.jl source
