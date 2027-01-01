---
type: Feature
title: "IO Table Builders, RAS/GRAS Balancing, Aggregation, Environmental Footprints, and GVC Export Decomposition"
description: "Constructing, aggregating, and RAS/GRAS-balancing IOData and MRIO tables, computing demand-shock impacts and environmental satellite footprints, and decomposing MRIO exports via Koopman-Wang-Wei and Hummels-Ishii-Yi vertical specialization."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl
tags: [io, mrio, ras, gras, footprint, gvc, kww, vertical-specialization, wiod, bea]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:34:43Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:22Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:02Z", method: "machine-confirmed" }
sources:
  - id: src-io
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl
    title: "Friedman-cli src/pillars/io.jl source"
  - id: doc-datasets
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/presets-and-datasets.md
    title: "Friedman-cli presets and bundled datasets reference"
  - id: mem-mrio
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/io/mrio.jl
    title: "MacroEconometricModels src/io/mrio.jl"
  - id: mem-plot-io
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/plotting/regression/io.jl
    title: "MacroEconometricModels src/plotting/regression/io.jl"
  - id: src-bounds
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/registry/bounds.jl
    title: "Friedman-cli src/registry/bounds.jl source"
  - id: src-error-policy
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/error_policy.jl
    title: "Friedman-cli src/output/error_policy.jl source"
---

`frdc` ships three built-in `IOData` families (five dataset keys), each carrying both `CO2` and `employment` satellite extensions for immediate footprint and impact work without external downloads.[^doc-datasets] `:wiot` is a 2-sector Miller-Blair table (`Agriculture`, `Manufacturing`); `:bea_io` (default `2022`, also `:bea_io_2017` and `:bea_io_2022`) provides 15-sector US BEA industry-by-industry accounts (`Compensation`, `Net Production Taxes`, `Gross Operating Surplus`); and `:wiod_mrio` delivers a 5-region (`USA`, `CHN`, `EUR`, `JPN`, `ROW`) by 6-sector global MRIO table (`Labor`, `Capital` value-added categories, `<REGION>_<SECTOR>` labels).[^doc-datasets]

To construct custom single- or multi-region tables, call `io.build` with `--flows` (`Z`) and `--final-demand` (`Y` or `f`) — plus optional `--value-added` or `--gross-output` (if both are omitted, gross output defaults to row sums of `Z + Y`) — or pass a single `--spec` JSON object, with `--check true` enforcing accounting balance identities.[^src-io] Rebalance updated tables via `io.balance` (`ras` for nonnegative flows or sign-preserving `gras`, `--tol 1e-10`, `--max-iter 1000`), and collapse regions or sectors conservatively via `io.aggregate` using `--region-map` and `--sector-map` JSON dictionaries (label-aware MRIO final-demand collapse handles unassigned FD columns and unequal per-region counts without stale prefixes, and preserves 1-to-1 region renames via `region_changed`; `MEM v2.2.2` `#1160`).[^src-io][^mem-mrio] Demand shocks run through `io.impact` (accepting `--shock` as a length-`n` JSON array or `{sector: delta}` map, `--closed` for Type II, and `--fix` for mixed exogenous-output models).[^src-io]

Environmental and global-value-chain accounting cover three dedicated ops: `io.footprint` attributes consumption-based satellite loads (`--extension CO2|employment`, `--by sector|region`); `io.export-decomp` computes the Koopman-Wang-Wei (2014) value-added export decomposition (DVA, RDV, FVA, PDC, VAX) for an MRIO `--region`; and `io.vertical-spec` returns Hummels-Ishii-Yi / KWW vertical specialization shares (VS, VS1, domestic content).[^src-io] All seven operations produce serializable `IOData` or result handles and support headless `plot` (`io.build`, `io.aggregate`, and `io.balance` via `IOData` `plot_result` with `view=:flows|:output`).[^src-io][^mem-plot-io] In `frdc` v2.1.2, the 6 handle-taking ops on this page (`io.aggregate`, `io.balance`, `io.footprint`, `io.impact`, `io.export-decomp`, `io.vertical-spec`; `io.build` takes no `--handle` — part of the **22** handle-taking `io.*` ops) accept `--data` as a seamless alias for `--handle` (passing both throws `usage/conflicting-options`, exit `2`, `retryable = false`, `fixable_by_args = true`, with `[{"op": "remove", "path": "/params/data"}]`, `#451`), and `error_policy` sets `retryable = false, fixable_by_args = true` on `usage/*`, `spec/*`, `model/*`, and fixable `data/*` errors (`#453`).[^src-bounds][^src-error-policy]

# Operations and options

| Operation (`op.id`) | CLI command | Key flags (defaults, choices, bounds) | Handle / Plot |
| :--- | :--- | :--- | :--- |
| [io.build](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl) | `frdc io build` | `--flows`, `--final-demand`, `--value-added`, `--gross-output`, `--spec` (JSON), `--sectors`, `--regions`, `--fd-cats`, `--va-cats`, `--unit` (`''`), `--year`, `--source` (`''`), `--check` (`true`) | Produces `IOData`; plot |
| [io.aggregate](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl) | `frdc io aggregate` | `--handle` (REQ, `IOData`), `--region-map` (JSON), `--sector-map` (JSON) | Produces `IOData`; plot |
| [io.balance](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl) | `frdc io balance` | `--handle` (REQ, `IOData`), `--method` (`ras`; `ras`/`gras`), `--tol` (`1e-10`, `>0`), `--max-iter` (`1000`, `>=1`) | Produces `IOData`; plot |
| [io.footprint](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl) | `frdc io footprint` | `--handle` (REQ, `IOData`), `--extension` (REQ, e.g. `CO2`, `employment`), `--by` (`sector`; `sector`/`region`) | Produces handle; plot |
| [io.impact](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl) | `frdc io impact` | `--handle` (REQ, `IOData`), `--shock` (REQ, JSON array or map), `--kind` (`output`), `--closed` (`false`), `--fix` (JSON map), `--check-productive` (`true`) | Produces handle; plot |
| [io.export-decomp](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl) | `frdc io export-decomp` | `--handle` (REQ, `IOData`), `--region` (MRIO region name) | Produces handle; plot |
| [io.vertical-spec](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl) | `frdc io vertical-spec` | `--handle` (REQ, `IOData`), `--region` (MRIO region name) | Produces handle; plot |

# Examples

```bash
# Build and save a custom 2-sector IOData handle
frdc io build --flows '[[10,4],[3,12]]' --final-demand '[20,25]' \
  --sectors Ag,Mfg --unit MUSD --year 2025 --save custom_io.jld2

# Regional CO2 footprints and US GVC export decomposition on global :wiod_mrio
frdc io footprint --handle :wiod_mrio --extension CO2 --by region --save co2_reg.jld2
frdc io export-decomp --handle :wiod_mrio --region USA --save kww_usa.jld2
frdc io vertical-spec --handle :wiod_mrio --region CHN --save vs_chn.jld2

# Final-demand Manufacturing shock impact on :wiot and GRAS rebalancing
frdc io impact --handle :wiot --shock '{"Manufacturing":10.0}' --kind output --save imp.jld2
frdc io balance --handle custom_io.jld2 --method gras --tol 1e-10 --save bal_io.jld2
```

# See also

* [Leontief and Ghosh Models, Price Dual, Multipliers, Linkages, Extraction, and Structural Decomposition](classical.md) - demand/supply inverses, linkages, extraction, and SDA.
* [Baqaee-Farhi Nonlinear Production Networks, Domar Weights, Hulten Theorem, and Misallocation Wedges](production-networks.md) - calibrating `ProductionNetwork` handles from `IOData`.
* [Data I/O](../data/io.md) - loading `:wiot`, `:bea_io`, and `:wiod_mrio` via `data.example`.
* [Reporting and Plotting](../infrastructure/reporting-plotting.md) - exporting footprint and KWW decomposition tables/charts.

[^src-io]: Friedman-cli src/pillars/io.jl source
[^doc-datasets]: Friedman-cli presets and bundled datasets reference
[^mem-mrio]: MacroEconometricModels src/io/mrio.jl
[^mem-plot-io]: MacroEconometricModels src/plotting/regression/io.jl
[^src-bounds]: Friedman-cli src/registry/bounds.jl source
[^src-error-policy]: Friedman-cli src/output/error_policy.jl source
