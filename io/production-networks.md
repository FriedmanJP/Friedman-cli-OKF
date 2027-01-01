---
type: Feature
title: "Baqaee-Farhi Nonlinear Production Networks, Domar Weights, Hulten Theorem, and Misallocation Wedges"
description: "Nested-CES Baqaee-Farhi production network calibration, cost- and revenue-based Domar weights, Hulten first-order and second-order curvature/Hessians, exact nonlinear equilibria, shock-grid sweeps, Harberger misallocation, and wedge decompositions."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl
tags: [io, production-networks, baqaee-farhi, hulten, domar, misallocation, ces]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:34:43Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:22Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:02Z", method: "machine-confirmed" }
sources:
  - id: src-io
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl
    title: "Friedman-cli src/pillars/io.jl source"
  - id: doc-recipes
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/recipes.md
    title: "Friedman-cli canonical agent recipes"
  - id: doc-datasets
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/presets-and-datasets.md
    title: "Friedman-cli presets and bundled datasets reference"
  - id: mem-serial-registry
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/core/serial/registry.jl
    title: "MacroEconometricModels src/core/serial/registry.jl"
  - id: src-bounds
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/registry/bounds.jl
    title: "Friedman-cli src/registry/bounds.jl source"
  - id: src-error-policy
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/error_policy.jl
    title: "Friedman-cli src/output/error_policy.jl source"
---

When input substitution elasticities deviate from the Leontief fixed-proportions limit ($\theta \neq 0$) or sectors charge markups ($\mu \ge 1$), use the `io.bf.*` family implementing Baqaee and Farhi (2019, 2020).[^src-io] Start with `io.bf.network` to calibrate a serializable `ProductionNetwork` handle from any `IOData` table (`:wiot`, `:bea_io_2022`, `:wiod_mrio`, or custom `io.build`), specifying `--theta` (intermediate elasticity, scalar or length-`n` JSON array), `--sigma` (household consumption elasticity, `> 0`), `--nests single|two` (enabling `--epsilon` VA-vs-intermediate and `--eta` across-factor elasticities), `--factors single|va_cats` (e.g., `Labor`/`Capital` in `:wiod_mrio`), and `--mu` markups/wedges.[^src-io][^doc-datasets] Like `LeontiefModel` and `GhoshModel` (registered in `MEM._SERIALIZABLE_TYPES` since `MEM v2.2.2`), `ProductionNetwork` handles serialize cleanly to `.jld2`, and all downstream `io.bf.*` ops also accept raw `IOData` handles by auto-calibrating default unit-elasticity parameters on the fly.[^src-io][^doc-recipes][^mem-serial-registry]

Local macro sensitivity is computed by `io.bf.domar` (returning cost-based and revenue-based Domar weights on `ProductionNetwork`, or Hulten weights on `IOData`, as a non-plottable table) and `io.bf.hulten` (first-order Hulten weights, optional second-order macro Hessian via `--hessian auto|full|none`, and factor/goods/Domar `--elasticities`).[^src-io] For large shocks where nonlinearities matter, `io.bf.equilibrium` solves the exact nested-CES unit-cost fixed point (`newton` or `fixedpoint`, `--tol 1e-10`, `--max-iter 500`, `--damping 0.5`) under `--dlog-a`, `--dlog-l`, and `--dlog-mu` vectors, while `io.bf.shock` sweeps a single `--sector` across `--range` (`[-0.5, 0.5]`, `--n-points 41`) comparing exact nonlinear $\Delta \log Y$ against first- and second-order Taylor approximations.[^src-io]

Distorted-economy welfare analysis splits into `io.bf.misallocation` (Proposition 5 Harberger distance to the efficient frontier and markup Hessian evaluated at `efficient` or `observed` allocations) and `io.bf.wedge-decomp` (Theorem 1 decomposition of $\Delta \log Y$ into pure technology versus allocative-efficiency reallocations under `--dlog-a`, `--dlog-l`, and `--dlog-mu`).[^src-io] Every op except `io.bf.domar` produces a serializable handle and supports headless `plot`. In `frdc` v2.1.2, all 7 `io.bf.*` ops (part of the **22** handle-taking `io.*` ops) accept `--data` as a seamless alias for `--handle` (passing both throws `usage/conflicting-options`, exit `2`, `retryable = false`, `fixable_by_args = true`, with `[{"op": "remove", "path": "/params/data"}]`, `#451`), and `error_policy` sets `retryable = false, fixable_by_args = true` on `usage/*`, `spec/*`, `model/*`, and fixable `data/*` errors (`#453`).[^src-bounds][^src-error-policy]

# Operations and options

| Operation (`op.id`) | CLI command | Key flags (defaults, choices, bounds) | Handle / Plot |
| :--- | :--- | :--- | :--- |
| [io.bf.network](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl) | `frdc io bf network` | `--handle` (REQ, `IOData`), `--theta` (`1`, JSON), `--sigma` (`1`, `>0`), `--epsilon` (`1`, JSON), `--eta` (`1`, JSON), `--nests` (`single`; `single`/`two`), `--factors` (`single`; `single`/`va_cats`), `--mu` (`1`, JSON), `--check` (`true`) | Produces `ProductionNetwork`; plot |
| [io.bf.domar](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl) | `frdc io bf domar` | `--handle` (REQ, `IOData` or `ProductionNetwork`) | Table only; no plot |
| [io.bf.hulten](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl) | `frdc io bf hulten` | `--handle` (REQ, `ProductionNetwork`/`IOData`), `--hessian` (`auto`; `auto`/`full`/`none`), `--elasticities` (`true`) | Produces handle; plot |
| [io.bf.equilibrium](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl) | `frdc io bf equilibrium` | `--handle` (REQ), `--dlog-a`, `--dlog-l`, `--dlog-mu`, `--method` (`newton`; `newton`/`fixedpoint`), `--tol` (`1e-10`, `>0`), `--max-iter` (`500`, `>=1`), `--damping` (`0.5`, `(0,1]`) | Produces handle; plot |
| [io.bf.shock](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl) | `frdc io bf shock` | `--handle` (REQ), `--sector` (REQ), `--range` (`[-0.5, 0.5]`), `--n-points` (`41`, schema `>=1`, runtime `>=2`) | Produces handle; plot |
| [io.bf.misallocation](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl) | `frdc io bf misallocation` | `--handle` (REQ), `--point` (`efficient`; `efficient`/`observed`), `--hessian` (`auto`; `auto`/`full`/`none`) | Produces handle; plot |
| [io.bf.wedge-decomp](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/io.jl) | `frdc io bf wedge-decomp` | `--handle` (REQ), `--dlog-a`, `--dlog-l`, `--dlog-mu` | Produces handle; plot |

# Examples

```bash
# Calibrate a distorted nested-CES ProductionNetwork on :wiot and inspect Domar/Hulten terms
frdc io bf network --handle :wiot --theta '[0.6,0.6]' --sigma 0.8 --mu '[1.15,1.0]' --save net.jld2
frdc io bf domar --handle net.jld2
frdc io bf hulten --handle net.jld2 --hessian full --save hulten.jld2

# Exact nonlinear TFP shock equilibrium, shock-curve sweep, misallocation, and wedge decomposition
frdc io bf equilibrium --handle net.jld2 --dlog-a -0.1,0.0 --save eq_shock.jld2
frdc io bf shock --handle net.jld2 --sector Manufacturing --range -0.3,0.3 --n-points 25 --save curve.jld2
frdc io bf misallocation --handle net.jld2 --point efficient
frdc io bf wedge-decomp --handle net.jld2 --dlog-a 0.05,0.0 --dlog-mu 0.02,0.0
```

# See also

* [Leontief and Ghosh Models, Price Dual, Multipliers, Linkages, Extraction, and Structural Decomposition](classical.md) - linear fixed-proportions benchmark models.
* [IO Table Builders, RAS/GRAS Balancing, Aggregation, Environmental Footprints, and GVC Export Decomposition](mrio-environmental.md) - constructing and balancing `IOData` inputs.
* [Structural Models and DSL](../structural/models-dsl.md) - dynamic DSGE and heterogeneous-agent macro models.
* [Reporting and Plotting](../infrastructure/reporting-plotting.md) - plotting nonlinear shock curves and Hulten elasticities.

[^src-io]: Friedman-cli src/pillars/io.jl source
[^doc-recipes]: Friedman-cli canonical agent recipes
[^doc-datasets]: Friedman-cli presets and bundled datasets reference
[^mem-serial-registry]: MacroEconometricModels src/core/serial/registry.jl
[^src-bounds]: Friedman-cli src/registry/bounds.jl source
[^src-error-policy]: Friedman-cli src/output/error_policy.jl source
