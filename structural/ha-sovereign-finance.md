---
type: Feature
title: "Heterogeneous-Agent Grid/Euler/HtM Diagnostics, Epstein-Zin Asset Pricing, and Sovereign Default"
description: "Stationary grid, Euler-error, two-asset hand-to-mouth, distributional/inequality IRF, Den Haan, Winberry-atom, and SAM matching diagnostics alongside Epstein-Zin asset pricing and sovereign default moments, Laffer curves, and event studies."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/structural_analysis.jl
tags: [structural, hank, heterogeneous-agents, two-asset, epstein-zin, asset-pricing, sovereign-default, sam]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:46:56Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:46:56Z" }
sources:
  - id: src-structural-solve
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/structural_solve.jl
    title: "Friedman-cli src/pillars/structural_solve.jl"
  - id: src-structural-analysis
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/structural_analysis.jl
    title: "Friedman-cli src/pillars/structural_analysis.jl"
  - id: doc-structural-macro
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/docs/src/structural-macro.md
    title: "Friedman-cli Structural Macro & DSL guide"
  - id: doc-footguns
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/docs/src/footguns-and-recovery.md
    title: "Friedman-cli Footguns & Automated Recovery"
---

This slice groups specialized quantitative diagnostics for heterogeneous-agent (HA), search-and-matching (SAM), macro-finance (Epstein-Zin), and sovereign-default models solved via [structural solvers](solvers.md) from the preset catalog in [models and DSL](models-dsl.md).[^src-structural-solve][^src-structural-analysis] `structural.ha-diagnostics` exposes **8** actions in a single handle-polymorphic entrypoint: `grid` (boundary mass and grid truncation checks), `euler` (maximum Euler-equation residual on `ProjectionSolution` or `HASteadyState`), `htm` (wealthy and poor hand-to-mouth shares on `CTTwoAssetSolution`, `CTTwoAssetGE`, or 2-asset `MultiBlockSteadyState`), `dist-irf` ($L_1$ and max-absolute distributional shift paths on `HADSGESolution`), `ineq-irf` (Gini and `p10..p90` percentile paths), `den-haan` (forecast accuracy test on `KrusellSmithSolution` or `HADSGESolution`), `winberry-atom` (borrowing-constraint point-mass plus interior moments), and `matching-probs` (DMP/SAM bounds verification that $f_t, q_t \in [0, 1]$).[^src-structural-solve]

In `frdc` `v2.1.0`, `structural.ha-diagnostics` supports passing **`--block <name>`** (converted to a `Symbol`) to target a specific agent block inside a **`MultiBlockSteadyState`** handle on actions `grid`, `htm`, and `winberry-atom`.[^src-structural-solve] Crucially, `--action htm` strictly requires a continuous-time two-asset block (`CTTwoAssetSolution` or `CTTwoAssetGE`, such as `kmv_two_asset`'s `:household` block); discrete-time `two_asset_hank` produces a `HASteadyState` (supported by `grid`), so passing `two_asset_hank` to `--action htm` fails with `spec/wrong-handle-type` (exit `4`).[^src-structural-solve] For `matching-probs`, users may pass explicit `--f-path` and `--q-path` (or `--theta-path` to infer the missing probability via $\theta_t = f_t / q_t$), or supply a DMP/SAM model/solution/simulation handle exposing both `f` and `q`; any breach of $[0, 1]$ emits envelope `warnings[]` with violation counts.[^src-structural-solve]

For macro-finance and international macroeconomics, `structural.asset-pricing` computes annualized equity/bond moments, the Hansen-Jagannathan bound, and real/nominal zero-coupon yield curves from an `Economy`, `PerturbationSolution`, or `DSGESolution` (defaulting to `--order 3` pruned perturbation when given an `Economy`, and enforcing `--n-periods >= 20` inside the handler even though schema metadata allows `>= 1`).[^src-structural-analysis][^doc-structural-macro] Note that `structural.asset-pricing` and `structural.sovereign-moments` both participate in the `--parallel auto|threads|distributed` RAM gate (`>= 32 GiB` host RAM or `FRDC_WORKER_MEM_BUDGET_MB >= 750 * dist_workers` for `distributed`, otherwise `auto`/`threads` without loading `Distributed`).[^doc-structural-macro][^doc-footguns] Sovereign-default analytics (`structural.sovereign-moments`, `structural.debt-laffer`, `structural.default-event-study`) strictly require a **`SovereignDefaultSolution`** handle (wrong-type handles exit `4` with `spec/wrong-handle-type`), and `structural.sovereign-moments` and `structural.default-event-study` enforce `--t-sim >= 10` (plus `--pre-window >= 1` and `--post-window >= 1` for event studies) inside the handler.[^src-structural-analysis]

# Operations and options

| Operation | CLI command | Options and defaults | Role |
|---|---|---|---|
| [structural.ha-diagnostics](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/structural_solve.jl) | `frdc structural ha-diagnostics` | `--handle` (handle; `HASteadyState`, `HADSGESolution`, `KrusellSmithSolution`, `MultiBlockSteadyState`, `ProjectionSolution`, `CTTwoAssetSolution`, `CTTwoAssetGE`, or DMP/SAM handle), `--block` (string; agent block `Symbol` for `MultiBlockSteadyState` on `grid`, `htm`, `winberry-atom`), `--action` (symbol, default `grid`; choices `grid`, `euler`, `htm`, `dist-irf`, `ineq-irf`, `den-haan`, `winberry-atom`, `matching-probs`), `--periods` (int, default `20`, `>= 1`), `--shock` (string, default `'1'`), `--shock-size` (float, default `1`), `--n-test` (int, default `1000`, `>= 1`), `--b-threshold` (float), `--a-threshold` (float), `--z-channel` (symbol; choices `tfp`, `effective_capital`), `--n-moments` (int, default `3`, schema `>= 1`; handler requires `>= 2`), `--dist` (json; 1D/2D distribution array), `--grid` (array_float; 1D asset grid), `--f-path` (array_float), `--q-path` (array_float), `--theta-path` (array_float) | Accepts HA/multi-block/SAM handle (or raw arrays on `winberry-atom`/`matching-probs`), returns diagnostic tables; no handle output, supports `plot`. |
| [structural.asset-pricing](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/structural_analysis.jl) | `frdc structural asset-pricing` | `--handle` (handle, **required**; `Economy`, `PerturbationSolution`, `DSGESolution`), `--sdf` (symbol), `--risk-free` (symbol), `--equity-return` (symbol), `--consumption-growth` (symbol), `--dividend-growth` (symbol), `--inflation` (symbol), `--leverage` (float, default `1`), `--maturities` (array_int; schema default `nothing`, `MEM` defaults to `1:40`, all `>= 1`), `--annualization` (int, default `4`, `>= 1`), `--n-gh` (int, default `5`, `>= 1`), `--n-periods` (int, default `10000`, schema `>= 1`; handler requires `>= 20`), `--burnin` (int, default `500`, `>= 0`), `--order` (int, default `3`, `>= 1`), `--steady-state` (handle), `--parallel` (symbol, default `auto`; choices `auto`, `threads`, `distributed`), `--dist-workers` (int, default `0`, `>= 0`) | Accepts model/solution handle, produces asset-pricing moments & yield-curve handle; no plot. |
| [structural.debt-laffer](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/structural_analysis.jl) | `frdc structural debt-laffer` | `--handle` (handle, **required**; `SovereignDefaultSolution`), `--y-idx` (int; 1-based income grid index in `1..length(income.states)`, defaults to median income state) | Accepts `SovereignDefaultSolution`, produces debt Laffer curve handle; no plot. |
| [structural.default-event-study](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/structural_analysis.jl) | `frdc structural default-event-study` | `--handle` (handle, **required**; `SovereignDefaultSolution`), `--pre-window` (int, default `12`, schema `>= 0`; handler requires `>= 1`), `--post-window` (int, default `8`, schema `>= 0`; handler requires `>= 1`), `--t-sim` (int, default `50000`, schema `>= 1`; handler requires `>= 10`), `--burnin` (int, default `1000`, `>= 0`) | Accepts `SovereignDefaultSolution`, produces default event-study handle; no plot. |
| [structural.sovereign-moments](https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/structural_analysis.jl) | `frdc structural sovereign-moments` | `--handle` (handle, **required**; `SovereignDefaultSolution`), `--t-sim` (int, default `20000`, schema `>= 1`; handler requires `>= 10`), `--burnin` (int, default `1000`, `>= 0`), `--n-paths` (int, default `4`, `>= 1`), `--parallel` (symbol, default `auto`; choices `auto`, `threads`, `distributed`), `--dist-workers` (int, default `0`, `>= 0`) | Accepts `SovereignDefaultSolution`, produces ergodic sovereign moments handle; no plot. |

# Examples

```bash
# 1. Discrete-time HA grid/Winberry diagnostics (one_asset_hank) and continuous-time 2-asset HtM (kmv_two_asset)
# Note: two_asset_hank stores a discrete HASteadyState, not CTTwoAssetSolution/CTTwoAssetGE (exits 4 on --action htm).
frdc structural preset --name one_asset_hank --save hank1.jld2
frdc structural steady-state --handle hank1.jld2 --save hank1_ss.jld2
frdc structural ha-diagnostics --action grid --handle hank1_ss.jld2 --block household
frdc structural ha-diagnostics --action winberry-atom --handle hank1_ss.jld2 --block household --n-moments 3
frdc structural preset --name kmv_two_asset --save kmv2.jld2
frdc structural steady-state --handle kmv2.jld2 --save kmv2_ss.jld2
frdc structural ha-diagnostics --action htm --handle kmv2_ss.jld2 --block household --b-threshold 0.05

# 2. SAM matching-probability bounds check (explicit paths or DMP handle)
frdc structural ha-diagnostics --action matching-probs --f-path 0.45,0.42,0.40 --q-path 0.70,0.72,0.75

# 3. Epstein-Zin asset pricing and nominal yield curve on Bansal-Yaron (2004)
frdc structural preset --name bansal_yaron_2004 --save by04.jld2
frdc structural asset-pricing --handle by04.jld2 --order 3 --annualization 12 --n-periods 10000 --burnin 500 --save by04_ap.jld2

# 4. Arellano (2008) sovereign default solve, moments, Laffer curve, and event study
frdc structural preset --name arellano_2008 --save arellano.jld2
frdc structural solve --handle arellano.jld2 --solver auto --save arellano_sol.jld2
frdc --seed 42 structural sovereign-moments --handle arellano_sol.jld2 --t-sim 20000 --burnin 1000 --n-paths 4 --save sov_mom.jld2
frdc structural debt-laffer --handle arellano_sol.jld2 --save sov_laffer.jld2
frdc --seed 42 structural default-event-study --handle arellano_sol.jld2 --pre-window 12 --post-window 8 --t-sim 50000 --save sov_evt.jld2
```

# See also

* [DSGE/HANK Presets, Equilibrium @model/@block/@agent DSL Sandbox, Priors, and Observation Mappings](models-dsl.md) - instantiating `two_asset_hank`, `kmv_two_asset`, `bansal_yaron_2004`, `arellano_2008`, and DMP/SAM presets.
* [Perturbation, Global, OccBin, SSJ HANK, Continuous-Time, OLG, and Rational-Inattention Solvers](solvers.md) - solving `HASteadyState`, `HADSGESolution`, `MultiBlockSteadyState`, and `SovereignDefaultSolution` handles.
* [Bayesian SMC/HMC/NUTS, GMM/SMM/IRF-Matching, DSGE-VAR, ABCD, Identification, and Smoothers](estimation-diagnostics.md) - panel simulation (`structural.simulate --n-paths`) and forecast-sufficiency diagnostics.
* [Handles, Confinement, and Reproducibility](../infrastructure/handles-reproducibility.md) - `--seed` determinism and RAM-gated `--parallel distributed` rules.

[^src-structural-solve]: Friedman-cli src/pillars/structural_solve.jl
[^src-structural-analysis]: Friedman-cli src/pillars/structural_analysis.jl
[^doc-structural-macro]: Friedman-cli Structural Macro & DSL guide
[^doc-footguns]: Friedman-cli Footguns & Automated Recovery
