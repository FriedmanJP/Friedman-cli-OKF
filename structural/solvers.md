---
type: Feature
title: "Perturbation, Global, OccBin, SSJ HANK, Continuous-Time, OLG, and Rational-Inattention Solvers"
description: "Deterministic and stochastic steady states, 16 canonical linear/nonlinear/HA/CT/OLG/RI solvers with pruned higher-order perturbation, Blanchard-Kahn determinacy, OccBin constraints, SSJ Jacobians, perfect-foresight and dynamic RI transitions, and sticky-info truncation."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl
tags: [structural, solvers, perturbation, occbin, ssj, hank, rational-inattention, steady-state, determinacy]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:34:43Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-24T00:31:44Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:02Z", method: "machine-confirmed" }
sources:
  - id: src-structural-solve
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl
    title: "Friedman-cli src/pillars/structural_solve.jl"
  - id: src-structural-analysis
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_analysis.jl
    title: "Friedman-cli src/pillars/structural_analysis.jl"
  - id: src-builders-solve-est
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/structural/builders_solve_est.jl
    title: "Friedman-cli src/structural/builders_solve_est.jl"
  - id: doc-structural-macro
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/structural-macro.md
    title: "Friedman-cli Structural Macro & DSL guide"
  - id: doc-footguns
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/footguns-and-recovery.md
    title: "Friedman-cli Footguns & Automated Recovery"
  - id: src-errors
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/errors.jl
    title: "Friedman-cli src/output/errors.jl"
  - id: mem-ssj
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/structural/dsge/heterogeneous/ssj.jl
    title: "MacroEconometricModels src/structural/dsge/heterogeneous/ssj.jl"
  - id: mem-agent-solvers
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/structural/dsl/agent_solvers.jl
    title: "MacroEconometricModels src/structural/dsl/agent_solvers.jl"
  - id: mem-dsge-sim
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/structural/dsge/simulation.jl
    title: "MacroEconometricModels src/structural/dsge/simulation.jl"
  - id: src-error-policy
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/error_policy.jl
    title: "Friedman-cli src/output/error_policy.jl source"
  - id: src-envelope
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/envelope.jl
    title: "Friedman-cli src/output/envelope.jl source"
---

This slice covers every equilibrium solution entrypoint operating on `Economy` handles created in [models and DSL](models-dsl.md), bridging deterministic/stationary steady states, linear and higher-order perturbation, heterogeneous-agent (HA) and continuous-time/OLG global solvers, rational-inattention (RI) and sticky/dispersed-information equilibrium solvers, sequence-space Jacobians (`SSJ`), occasionally binding constraints (`OccBin`), and nonlinear transitions.[^src-structural-solve][^doc-structural-macro] `structural.solve` dispatches across linear shortcuts (`auto`, `gensys`, `klein`, `blanchard_kahn`), the `ri` alias, and **16 canonical solvers**: `perturbation`, `egm`, `two_asset_egm`, `dcegm`, `howard_vfi`, `upwind_hjb`, `lifecycle_egm`, `ssj`, `reiter`, `krusell_smith`, `projection`, `pfi`, `vfi`, `rational_inattention`, `sticky_info`, and `dispersed_info`.[^src-builders-solve-est] Sovereign default `Economy` and `EndogenousPricingBlock` handles solve via `--solver auto` or `howard_vfi` with `--solver-opts` keys `mode`, `damping`, `howard_steps`, `init_horizon`, and `threaded`.[^src-structural-solve]

In `frdc` `v2.1.0`, higher-order perturbation (`--order 1|2|3`) **always** evaluates with pruned state-space dynamics (`--pruning` is fixed `true`): passing `--no-pruning` fails immediately with `usage/unsupported-option` (exit `2`, enforcing pruned evaluation without explosive sample paths).[^src-structural-solve][^doc-footguns] `structural.stochastic-steady-state` computes precautionary risk adjustments from either the closed-form `pruned` state space or nonlinear `fixed_point` iteration (default `--order 3` when passed an un-solved `Economy`).[^src-structural-analysis] For rational inattention, `--strategic-complementarity` accepts either a scalar float or a **float array** (`Float64[]`) for multi-block GE-RI economies; when `structural.transition` receives a square shock covariance matrix `sp` on a **single-channel LQG RI** `@model` (such as `sims_2003`; `:multiblock` presets like `mackowiak_wiederholt_2015` are rejected), it automatically dispatches to `MEM.solve_ri_transition` (forwarding `omega_path`, `capacity_path`, `tol`, `max_iter`, and `damping` from `--solver-opts`).[^src-builders-solve-est]

Before proceeding to [estimation and diagnostics](estimation-diagnostics.md) or [policy counterfactuals](policy-counterfactuals.md), validate local uniqueness with `structural.determinacy` (which probes `Economy` handles silently via `MEM.solve(obj; silent = true)` and reports `is_determined`, Blanchard-Kahn/Sims `determinacy_label`, and eigenvalue modulus).[^src-structural-solve] Under the strict Blanchard-Kahn determinacy guard (`MEM v2.2.1` `#1132`), `structural.simulate` — plus `irf` and `fevd` in [innovation and forecast](../multivariate/innovation-forecast.md) — throws `MEM.DSGESolveError` (`model/dsge-solve`, exit `5`, `retryable = false`, `fixable_by_args = true` under `error_policy`, `#453`, with an `--allow-indeterminate` `fix_hint`) on a non-determinate `DSGESolution` (`eu != [1, 1]`) unless `--allow-indeterminate` (`default = false`) is passed; for 1st-order `perturbation` (`--order 1`, including `gensys`, `klein`, `blanchard_kahn`, `bk`, and `sparse_klein`), `--solver-opts` extracts and forwards `allow_indeterminate`, `check_determinacy`, `strict`, and `silent`.[^src-structural-solve][^src-builders-solve-est][^src-errors][^src-error-policy][^mem-dsge-sim] On `structural.solve`, `_ss_check_solver_compat` checks `hasmethod(MEM.solve, Tuple{typeof(obj),typeof(solver)})` and rejects incompatible `--solver` + `Economy` pairs (for example `huggett --solver egm`) with `spec/invalid` (exit `4`, `retryable = false`, `fixable_by_args = true`), listing valid solvers and emitting an RFC 6902 `suggested_patch` (e.g., `replace /params/solver -> "ssj"`).[^src-builders-solve-est][^src-error-policy] Non-finite floating-point values in solver or diagnostic tables serialize as RFC 8259 `null` paired with a 0-based `nonfinite` map (`#452`).[^src-envelope] For sequence-space HANK models, `SSJ` Ho–Kalman state-space realization (`MEM v2.2.1` `#1129`) uses real Sylvester Riesz–Schur stable-subspace decoupling instead of `0.999` eigenvalue rescaling, returning genuinely unstable sequences unscaled with `eu = [0, 0]`.[^mem-ssj] `structural.ssj-jacobian` computes block Jacobians (`H_U`, `H_Z`) and the general-equilibrium impulse operator `G_U` returned as three named tables (`summary`, `steady_state`, `impact`); supply `--exogenous` steady-state input roots (e.g., `K`, `Z` on `one_asset_hank`) when required by downstream blocks.[^src-structural-solve] For occasionally binding constraints (up to two simultaneous bounds, including model parameter-symbol RHS bounds like `i[t] >= i_min`), `--constraint` is typed `:json`, so CLI expression strings must be JSON-quoted (`'"r[t] >= 0.0"'`) or passed as JSON objects; `structural.occbin` defaults to `--no-anticipated` (`anticipated = false`, Guerrieri-Iacoviello 2015 sequential unanticipated multi-shock paths); pass `--anticipated` for perfect foresight and `--curb-retrench` to damp regime cycling.[^src-structural-solve][^doc-structural-macro] Finally, `structural.sticky-truncate` lowers sticky-information economies into finite cohort-truncation rational-expectations economies of horizon `J >= 1` for linear solvers and news-matrix workflows.[^src-structural-analysis]

# Operations and options

| Operation | CLI command | Options and defaults | Role |
|---|---|---|---|
| [structural.steady-state](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl) | `frdc structural steady-state` | `--handle` (handle, **required**; `Economy`), `--solver` (string; `native`, `optim`, `nlopt`, `nonlinearsolve`, or HA solver name), `--solver-opts` (json), `--overrides` (json; applied prior to solving), `--tol` (float, default `1e-10`, `> 0`), `--validate` (bool, default `true`), `--algorithm` (symbol), `--initial-guess` (array_float) | Accepts `Economy`, produces `EconomySteadyState`, `HASteadyState`, or `MultiBlockSteadyState`; no plot. |
| [structural.stochastic-steady-state](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_analysis.jl) | `frdc structural stochastic-steady-state` | `--handle` (handle, **required**; `Economy`, `PerturbationSolution`, `DSGESolution`), `--method` (symbol, default `pruned`; choices `pruned`, `fixed_point`), `--order` (int, default `3`, `>= 1`), `--tol` (float, default `1e-10`, `> 0`), `--max-iter` (int, default `200`, `>= 1`), `--steady-state` (handle) | Accepts model/solution handle, produces risky steady-state handle; no plot. |
| [structural.solve](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl) | `frdc structural solve` | `--handle` (handle, **required**; `Economy`, `EconomySteadyState`, `EndogenousPricingBlock`, or RI/OLG/CT problem), `--solver` (string, default `auto`; linear shortcuts `auto`, `gensys`, `klein`, `blanchard_kahn`, alias `ri`, and 16 canonical solvers; incompatible pairs return `spec/invalid` (`exit 4`, `retryable = false`, `fixable_by_args = true`) with `suggested_patch`), `--order` (int, default `1`, `>= 1`; perturbation `1..3`), `--pruning` (bool, default `true`; `--no-pruning` rejected with exit `2`), `--solver-opts` (json; solver, 1st-order determinacy flags, Reiter `capital_timing`, or sovereign options), `--steady-state` (handle), `--strategic-complementarity` (json; scalar float or float array for multi-block RI), `--horizon` (int, `>= 1`; RI or SSJ horizon) | Accepts model/problem handle, produces solution handle; no plot. |
| [structural.determinacy](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl) | `frdc structural determinacy` | `--handle` (handle, **required**; solved model or `Economy`) | Accepts handle, returns diagnostic table (`determined`, `code`, `label`, `exists`, `unique`, `n_eigenvalues`, `max_modulus`); no handle output, no plot. |
| [structural.occbin](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl) | `frdc structural occbin` | `--handle` (handle, **required**; `Economy` or `EconomySteadyState`), `--mode` (symbol, default `solve`; choices `solve`, `irf`), `--constraint` (json; JSON-quoted expression string `'"i[t] >= 0.0"'`, object, or array of up to 2; accepts parameter-symbol RHS), `--alt-handle` (handle), `--shock` (string; name or 1-based index), `--shock-size` (float, default `1`), `--shock-path` (json; 1D/2D array), `--periods` (int, default `40`, `>= 1`), `--max-iter` (int, default `100`, `>= 1`), `--anticipated` (bool, default `false`; `--no-anticipated` = GI-2015 sequential), `--curb-retrench` (bool, default `false`), `--steady-state` (handle) | Accepts `Economy`/SS handle, produces `OccBinSolution` or `OccBinIRF` handle; supports `plot`. |
| [structural.transition](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl) | `frdc structural transition` | `--handle` (handle, **required**; `Economy`, `EconomySteadyState`, `RationalInattentionProblem`), `--shock` (string), `--shock-size` (float, default `1`), `--shock-path` (json; 1D/2D array or `{shock: [...]}`; square matrix on RI `Economy` dispatches `solve_ri_transition`), `--periods` (int, default `40`, `>= 1`), `--solver` (symbol), `--solver-opts` (json; RI accepts `omega_path`, `capacity_path`, `tol`, `max_iter`, `damping`), `--steady-state` (handle), `--initial-state` (array_float), `--terminal-state` (array_float), `--initial-path` (handle or 2D JSON array), `--warm-start` (symbol; choices `auto`, `linear`, `flat`), `--homotopy` (bool) | Accepts model/SS/RI handle, produces transition path handle (`PerfectForesightPath`, `DynamicRISolution`, etc.); supports `plot`. |
| [structural.ssj-jacobian](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl) | `frdc structural ssj-jacobian` | `--handle` (handle, **required**; multi-block `Economy`), `--periods` (int, default `50`, `>= 1`), `--unknowns` (array_string, **required**), `--targets` (array_string, **required**), `--shock-ports` (array_string, **required**), `--exogenous` (json), `--overrides` (json), `--eps` (float, default `1e-05`, `> 0`) | Accepts multi-block `Economy`, returns 3 tables (`summary`, `steady_state`, `impact`); no handle output, no plot. |
| [structural.sticky-truncate](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_analysis.jl) | `frdc structural sticky-truncate` | `--handle` (handle, **required**; sticky-information `Economy`), `--trunc` (int, default `40`, `>= 1`) | Accepts sticky-info `Economy`, produces finite cohort-truncation rational-expectations `Economy` handle; no plot. |

## Solver option notes (`--solver-opts`)

Canonical constructors reject unknown keys with `usage/invalid-solver-option` (exit `2`, `retryable = false`, `fixable_by_args = true` under `error_policy`, `#453`) and single-op RFC 6902 `"move"` patches (`from` -> `path`, falling back to `"remove"` when the target key exists in the original `user_opts` passed via `build_solver(...; user_opts = opts)` so popped solver keys are preserved, `#451` / `#74`; edit-distance cutoff `max(3, cld(len, 2))`) under `/params/solver_opts/...`.[^src-builders-solve-est][^src-error-policy] Key solver-specific fields:

- `perturbation`: `order`, `method` (`gensys`, `klein`, `blanchard_kahn`, `sparse_klein`); for `--order 1`, `--solver-opts` also forwards boolean determinacy flags `allow_indeterminate`, `check_determinacy`, `strict`, and `silent`.
- `egm` / `dcegm` / `lifecycle_egm`: `max_iter`, `tol`; `two_asset_egm` / `howard_vfi` / `vfi`: adds `howard_steps`; `upwind_hjb`: `max_iter`, `tol`, `dt`.
- `ssj`: `T_horizon`, `n_reduced`, `unknowns`, `targets`, `shocks`, `eps`, `endogenous_gain`, `ri_tol`, `ri_max_iter` (plus extra `observables`, `exogenous`, `params`, `rho`, `sigma` forwarded to `solve`).
- `reiter` (alias `winberry`): `n_reduced`, `hh_solver`, `distribution`, `n_moments`, `n_quad`, plus `capital_timing` (`auto`, `end_of_period`, `predetermined`; routed into `MEM.solve(econ, Reiter(); capital_timing=...)`, `MEM v2.2.1` `#1137`, rejecting invalid values with `usage/invalid-solver-option`, `retryable = false`, `fixable_by_args = true`).[^mem-agent-solvers]
- `krusell_smith`: `T_sim`, `T_burn` (aliases `burnin`, `burn`), `max_outer`, `seed`.
- `projection`: `degree`, `max_iter`, `tol`; `pfi`: adds `damping`.
- `rational_inattention` (alias `ri`): `strategic_complementarity` (scalar or vector), `horizon`, `method`, `ma_trunc`, `tol`, `max_iter`, `anderson_m`.
- `sticky_info`: `method`, `max_lag`, `state_trunc`, `trunc`, `likelihood`, `fire_method`; `dispersed_info`: `ma_trunc`, `tol`, `max_iter`, `anderson_m`, `fire_method`.

# Examples

```bash
# 1. Steady state, pruned 3rd-order perturbation, stochastic steady state, and determinacy
frdc structural preset --name caldara_ez_rbc --save ez.jld2
frdc structural steady-state --handle ez.jld2 --save ez_ss.jld2
frdc structural solve --handle ez.jld2 --steady-state ez_ss.jld2 --solver perturbation --order 3 --save ez_sol3.jld2
frdc structural stochastic-steady-state --handle ez_sol3.jld2 --method pruned --save ez_sss.jld2
frdc structural determinacy --handle ez_sol3.jld2

# 2. GE-RI solve (scalar strategic complementarity on MW15; vector on multi-block RI) and dynamic RI transition (single-channel LQG RI)
frdc structural preset --name mackowiak_wiederholt_2015 --save mw15.jld2
frdc structural solve --handle mw15.jld2 --solver rational_inattention --strategic-complementarity 0.85 --horizon 24 --save mw15_sol.jld2
frdc structural solve --handle mb_ri.jld2 --solver rational_inattention --strategic-complementarity '[0.3, 0.5]' --horizon 24 --save mb_ri_sol.jld2
frdc structural preset --name sims_2003 --save sims03.jld2
frdc structural transition --handle sims03.jld2 --shock-path '[[0.01]]' --periods 20 --solver-opts '{"tol": 1e-8, "max_iter": 200}' --save sims03_ri_path.jld2

# 3. OccBin ZLB IRF (JSON-quoted --constraint; sequential unanticipated GI-2015 default + curb retrenchment)
frdc structural occbin --handle sw07.jld2 --mode irf --constraint '"r[t] >= 0.0"' --shock 1 --shock-size -3.0 --periods 40 --curb-retrench --save zlb_irf.jld2

# 4. SSJ sequence-space Jacobians (pass steady-state root inputs via --exogenous) and sticky-information finite cohort truncation
frdc structural preset --name one_asset_hank --save hank1.jld2
frdc structural ssj-jacobian --handle hank1.jld2 --periods 50 --unknowns K --targets asset_mkt --shock-ports Z --exogenous '{"K": 35.7043, "Z": 1.0}'
frdc structural preset --name mankiw_reis_2002 --save mr02.jld2
frdc structural sticky-truncate --handle mr02.jld2 --trunc 40 --save mr02_trunc.jld2
```

# See also

* [DSGE/HANK Presets, Equilibrium @model/@block/@agent DSL Sandbox, Priors, and Observation Mappings](models-dsl.md) - building `Economy` and preset handles, plus `GLOBAL_COMPILED_CACHE` reuse.
* [Bayesian SMC/HMC/NUTS, GMM/SMM/IRF-Matching, DSGE-VAR, ABCD, Identification, and Smoothers](estimation-diagnostics.md) - passing solved models to `structural.abcd`, `structural.simulate`, `structural.estimate`, and `structural.autocovariance`.
* [Heterogeneous-Agent Grid/Euler/HtM Diagnostics, Epstein-Zin Asset Pricing, and Sovereign Default](ha-sovereign-finance.md) - HA grid/Euler/HtM checks, asset-pricing moments, and sovereign default analytics on solved handles.
* [Sequence-Space News Matrices, Optimal Policy, ZLB LCP Floors, Modesty, Lucas Wedge, and Spanning](policy-counterfactuals.md) - converting `DSGESolution`, `PerturbationSolution`, `SSJEconomySolution`, and `OccBinIRF` handles into `PolicyCausalEffects`.
* [Reporting and Headless Plotting](../infrastructure/reporting-plotting.md) - plotting `OccBinIRF` and `PerfectForesightPath` handles cleanly with `plot --out`.

[^src-structural-solve]: Friedman-cli src/pillars/structural_solve.jl
[^src-structural-analysis]: Friedman-cli src/pillars/structural_analysis.jl
[^src-builders-solve-est]: Friedman-cli src/structural/builders_solve_est.jl
[^doc-structural-macro]: Friedman-cli Structural Macro & DSL guide
[^doc-footguns]: Friedman-cli Footguns & Automated Recovery
[^src-errors]: Friedman-cli src/output/errors.jl
[^mem-ssj]: MacroEconometricModels src/structural/dsge/heterogeneous/ssj.jl
[^mem-agent-solvers]: MacroEconometricModels src/structural/dsl/agent_solvers.jl
[^mem-dsge-sim]: MacroEconometricModels src/structural/dsge/simulation.jl
[^src-error-policy]: Friedman-cli src/output/error_policy.jl source
[^src-envelope]: Friedman-cli src/output/envelope.jl source
