---
type: Feature
title: "Leontief and Ghosh Models, Price Dual, Multipliers, Linkages, Extraction, and Structural Decomposition"
description: "Classical demand-driven Leontief and supply-driven Ghosh models, direct coefficients, Type I/II multipliers, Rasmussen linkages, key-sector classification, price pass-through, network stats, hypothetical extraction, and two-polar SDA."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/io.jl
tags: [io, leontief, ghosh, multipliers, linkages, extraction, sda, price-model]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:20:00Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:22Z" }
sources:
  - id: src-io
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/io.jl
    title: "Friedman-cli src/pillars/io.jl source"
  - id: src-jld2
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/storage/jld2_store.jl
    title: "Friedman-cli src/storage/jld2_store.jl source"
  - id: doc-footguns
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/docs/src/footguns-and-recovery.md
    title: "Friedman-cli footguns and automated recovery guide"
  - id: doc-recipes
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/docs/src/recipes.md
    title: "Friedman-cli canonical agent recipes"
---

Classical input-output operations in `frdc` consume `IOData` handles — either built via `io.build` in [MRIO and environmental IO](mrio-environmental.md) or referenced with colon-prefixed bundled tables (`:wiot`, `:bea_io`, `:bea_io_2017`, `:bea_io_2022`, `:wiod_mrio`).[^src-io][^doc-recipes] `io.leontief` computes the demand-driven technical coefficients $A = Z \hat{x}^{-1}$ and Leontief inverse $L = (I - A)^{-1}$, while `io.ghosh` computes the supply-driven allocation matrix $B = \hat{x}^{-1} Z$ and Ghosh inverse $G = (I - B)^{-1}$; both enforce Hawkins-Simon productivity checks (spectral radius `< 1`) via `--check-productive true` before inverting.[^src-io] Critically, `LeontiefModel` and `GhoshModel` are excluded from JLD2 serialization: passing `--save` to `io.leontief` or `io.ghosh` fails with `data/not-serializable` (exit `3`).[^src-jld2][^doc-footguns] Persist the parent `IOData` handle instead and recompute inverses on demand, or pass outputs through an in-memory DAG (`$step`) in [DAG and sweeps](../infrastructure/dag-sweeps.md).

Downstream analytical ops split cleanly by serializability and plotting.[^src-io] `io.direct-coefficients` (`--side technical|allocation`) and `io.key-sectors` (`--forward ghosh|leontief`, returning Rasmussen quadrants `key`, `backward`, `forward`, `weak`) emit inline tables without handles or plots. `io.multipliers` (`--kind output|income|employment`, `--closed` for household-closed Type II), `io.linkages`, `io.network-stats` (Domar weights, Herfindahl concentration, APL, upstreamness/downstreamness), `io.price-model` (value-added `--dva` and tax-wedge `--dtax` cost-push duals in `leontief` or `ghosh` mode), `io.hypothetical-extraction` (Dietzenbacher-Lahr `complete`, `backward`, `forward`, or `partial` with `--share` and optional MRIO `--region`), and `io.sda` (two-polar `additive` or `multiplicative` structural decomposition taking `--base` and `--compare` instead of `--handle`) all produce serializable, plottable handles.[^src-io]

# Operations and options

| Operation (`op.id`) | CLI command | Key flags (defaults, choices, bounds) | Handle / Plot |
| :--- | :--- | :--- | :--- |
| [io.leontief](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/io.jl) | `frdc io leontief` | `--handle` (REQ, `IOData`), `--check-productive` (`true`) | Non-serializable `LeontiefModel` (no `--save`); plot |
| [io.ghosh](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/io.jl) | `frdc io ghosh` | `--handle` (REQ, `IOData`), `--check-productive` (`true`) | Non-serializable `GhoshModel` (no `--save`); no plot |
| [io.direct-coefficients](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/io.jl) | `frdc io direct-coefficients` | `--handle` (REQ, `IOData`), `--side` (`technical`; `technical`/`allocation`) | Table only; no plot |
| [io.multipliers](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/io.jl) | `frdc io multipliers` | `--handle` (REQ, `IOData`), `--kind` (`output`; `output`/`income`/`employment`), `--closed` (`false`) | Produces handle; plot |
| [io.linkages](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/io.jl) | `frdc io linkages` | `--handle` (REQ, `IOData`), `--forward` (`ghosh`; `ghosh`/`leontief`) | Produces handle; plot |
| [io.key-sectors](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/io.jl) | `frdc io key-sectors` | `--handle` (REQ, `IOData`), `--forward` (`ghosh`; `ghosh`/`leontief`) | Table only; no plot |
| [io.network-stats](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/io.jl) | `frdc io network-stats` | `--handle` (REQ, `IOData`) | Produces handle; plot |
| [io.price-model](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/io.jl) | `frdc io price-model` | `--handle` (REQ, `IOData`), `--dva` (JSON), `--dtax` (JSON), `--mode` (`leontief`; `leontief`/`ghosh`), `--check-productive` (`true`) | Produces handle; plot |
| [io.hypothetical-extraction](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/io.jl) | `frdc io hypothetical-extraction` | `--handle` (REQ, `IOData`), `--sectors`, `--mode` (`complete`; `complete`/`backward`/`forward`/`partial`), `--share` (`1`, `(0,1]`), `--region`, `--check-productive` (`true`) | Produces handle; plot |
| [io.sda](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/io.jl) | `frdc io sda` | `--base` (REQ, `IOData`), `--compare` (REQ, `IOData`), `--method` (`additive`; `additive`/`multiplicative`), `--factors` (`technology`/`final_demand`/`fd_level`/`fd_mix`/`fd_destination`/`intensity`), `--on` (`output`) | Produces handle; plot |

# Examples

```bash
# Leontief & Ghosh inverses (omit --save: LeontiefModel/GhoshModel are non-serializable)
frdc io leontief --handle :wiot
frdc io direct-coefficients --handle :wiot --side allocation

# Output multipliers, Rasmussen key sectors, and value-added price pass-through on BEA 2022
frdc io multipliers --handle :bea_io_2022 --kind output --save bea_mult.jld2
frdc io key-sectors --handle :bea_io_2022 --forward ghosh
frdc io price-model --handle :wiot --dva '{"Agriculture":0.1}' --mode leontief

# Two-polar additive SDA of CO2 emissions between US BEA 2017 and 2022
frdc io sda --base :bea_io_2017 --compare :bea_io_2022 --method additive --on CO2 --save sda_co2.jld2
```

# See also

* [IO Table Builders, RAS/GRAS Balancing, Aggregation, Environmental Footprints, and GVC Export Decomposition](mrio-environmental.md) - building `IOData`, balancing tables, demand shocks, and MRIO GVC metrics.
* [Baqaee-Farhi Nonlinear Production Networks, Domar Weights, Hulten Theorem, and Misallocation Wedges](production-networks.md) - nested-CES generalization when substitution elasticities differ from Leontief zero.
* [Handles and Reproducibility](../infrastructure/handles-reproducibility.md) - JLD2 serialization rules and `data/not-serializable` exclusions.
* [DAGs and Sweeps](../infrastructure/dag-sweeps.md) - passing non-serializable intermediates via `$step` in `frdc run`.

[^src-io]: Friedman-cli src/pillars/io.jl source
[^src-jld2]: Friedman-cli src/storage/jld2_store.jl source
[^doc-footguns]: Friedman-cli footguns and automated recovery guide
[^doc-recipes]: Friedman-cli canonical agent recipes
