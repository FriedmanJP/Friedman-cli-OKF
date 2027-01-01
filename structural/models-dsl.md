---
type: Feature
title: "DSGE/HANK Presets, Equilibrium @model/@block/@agent DSL Sandbox, Priors, and Observation Mappings"
description: "Instantiation of 48 built-in structural models and composable blocks, zero-eval 3-stage AST DSL sandboxing with JSON-mode GE builders, information structures, priors, and observation mappings."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl
tags: [structural, dsge, hank, dsl, presets, priors, observation, rational-inattention, sandbox]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:34:43Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:46:56Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:02Z", method: "machine-confirmed" }
sources:
  - id: src-structural-solve
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl
    title: "Friedman-cli src/pillars/structural_solve.jl"
  - id: src-structural-empirical
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_empirical.jl
    title: "Friedman-cli src/pillars/structural_empirical.jl"
  - id: src-dsl-sandbox
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/structural/dsl_sandbox.jl
    title: "Friedman-cli src/structural/dsl_sandbox.jl"
  - id: src-dsl-allowlist
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/structural/dsl_allowlist.jl
    title: "Friedman-cli src/structural/dsl_allowlist.jl"
  - id: src-builders
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/structural/builders.jl
    title: "Friedman-cli src/structural/builders.jl"
  - id: src-compiled-cache
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/structural/compiled_cache.jl
    title: "Friedman-cli src/structural/compiled_cache.jl"
  - id: doc-structural-macro
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/structural-macro.md
    title: "Friedman-cli Structural Macro & DSL guide"
  - id: ref-structural-dsl
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/skills/friedman-cli/references/structural-dsl.md
    title: "Friedman-cli structural-dsl skill reference"
  - id: src-errors
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/errors.jl
    title: "Friedman-cli src/output/errors.jl"
  - id: mem-agent-blocks
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/structural/dsl/agent_blocks.jl
    title: "MacroEconometricModels src/structural/dsl/agent_blocks.jl"
  - id: mem-block-macro
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/structural/dsl/block_macro.jl
    title: "MacroEconometricModels src/structural/dsl/block_macro.jl"
  - id: mem-dsl-passes
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/structural/dsl/passes.jl
    title: "MacroEconometricModels src/structural/dsl/passes.jl"
  - id: mem-dsl-ir
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/structural/dsl/ir.jl
    title: "MacroEconometricModels src/structural/dsl/ir.jl"
  - id: mem-observation
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/structural/estimation/observation.jl
    title: "MacroEconometricModels src/structural/estimation/observation.jl"
  - id: src-error-policy
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/error_policy.jl
    title: "Friedman-cli src/output/error_policy.jl source"
  - id: src-presets
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/structural/presets.jl
    title: "Friedman-cli src/structural/presets.jl source"
  - id: src-test-meta
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/test_meta.jl
    title: "Friedman-cli src/output/test_meta.jl source"
  - id: mem-problem
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/structural/estimation/problem.jl
    title: "MacroEconometricModels src/structural/estimation/problem.jl"
---

The structural modeling entrypoints construct `Economy`, `ObservationModel`, and `PriorSpec`/`JointPrior` handles strictly without `Core.eval`, `Base.eval`, or `Base.include`, feeding directly into [solvers](solvers.md), [estimation diagnostics](estimation-diagnostics.md), [HA/sovereign diagnostics](ha-sovereign-finance.md), and [policy counterfactuals](policy-counterfactuals.md).[^src-structural-solve][^doc-structural-macro] Mode A uses pure JSON IR builders (`structural.preset` for all 48 built-in entries, `structural.build --spec/--spec-file`, `structural.observe`, and `structural.priors`), where `build_economy_from_json` accepts both Unicode `𝔼[...]` and the **JSON-only** ASCII rewrite `E_expect(...)`, multi-block `"preset_block"` composition, and first-class `Economy(...)` general-equilibrium JSON keywords (`unknowns`, `targets`, `ge_shocks`, `exogenous`, `bounds`, `initial_guess`, `shock_rho`, `shock_sigma`, `steady_state`, `compile_now`, `shock_correlations`, `linear`).[^src-structural-empirical][^src-builders][^doc-structural-macro] Mode A presets take **ASCII** `--overrides` keyword names (discoverable via `frdc structural preset --list`), and `structural.update-params` mutates parameter values immutably while reusing the 64-entry thread-safe `GLOBAL_COMPILED_CACHE` LRU keyed by parameter-invariant topology SHA-256.[^src-structural-solve][^src-compiled-cache]

Mode B executes `.jl` files (`--dsl`) or inline code (`--code`) through a 3-stage capability-bound AST interpreter: Stage 1 enforces valid UTF-8, `<= 512 KiB` source size, `<= 25,000` AST nodes, `<= 64` nesting depth, and a hard blocklist over `:function`, `:->`, `:do`, short-form `f(x) = ...`, `:for`, `:while`, `:try`, `:import`, `:using`, `:module`, `:baremodule`, `:macro`, `:struct`, `:const`, `:global`, `:quote`, `:ccall`, `:llvmcall`, `:cglobal`, `:foreigncall`, `GlobalRef`, I/O/system symbols (`eval`, `include`, `ENV`, `Base`, `Core`, `Main`, `Sys`, `Sockets`, `Downloads`, `Pkg`, `Threads`, `unsafe_*`), and closure-bearing `MarkovTransition` and `CallableDefaultCost`.[^src-dsl-sandbox][^src-dsl-allowlist] Stage 2 expands strictly the **5** top-level macros (`@model`, `@block`, `@agent`, `@observe`, `@priors`, optionally prefixed with `MEM.` or `MacroEconometricModels.`) via non-recursive `macroexpand(MEM, ...)`, allowing **27** nested sub-macros (`@inputs`, `@outputs`, `@parameters`, `@variables`, `@var`, `@shocks`, `@information`, `@equations`, `@steady_state`, `@calibrate`, `@constraints`, `@optimize`, `@objective`, `@choose`, `@subject_to`, `@time`, `@states`, `@state`, `@discrete`, `@controls`, `@transition`, `@drift`, `@terminal`, `@demographics`, `@aggregate`, `@prefilter`, `@covariance`).[^src-dsl-sandbox][^src-dsl-allowlist] Stage 3 evaluates inside an isolated `_DslScope` capped at `<= 200,000` steps, `<= 10,000` loop/comprehension iterations (macro-emitted `:for` is permitted strictly inside `@priors`), `<= 100,000` allocated elements, and `<= 1,024` tuple/named-tuple entries; violations fail with `usage/dsl-sandbox-denied` (exit `2`) and parse errors with `usage/dsl-syntax-error` (exit `2`).[^src-dsl-sandbox][^ref-structural-dsl]

Several critical syntax, validation, and serialization contracts apply across both modes. Compile-time `MEM.SpecificationError` checks surface as `spec/invalid` (exit `4`, `retryable = false`, `fixable_by_args = true` under `error_policy`, `#453`) with tailored `fix_hint` guidance for comma-separated `@parameters a = 1.0, b = 2.0` (and `@observe` `@parameters` — Julia parses `,` tighter than `=` as tuple assignment; always write `@parameters begin ... end` or space-separated `@parameters a = 1.0 b = 2.0`), duplicate equation or constraint labels (`ScopePortCheckPass`, `MEM v2.2.1` `#1140`), parameter defaults outside declared `bounds` (`ParameterDecl`), and `E_expect(...)` inside `@equations` (recommending Unicode `𝔼[...]` in Mode B `.jl` files or Mode A JSON `--spec`, where `E_expect(...)` is rewritten).[^src-errors][^src-error-policy][^mem-block-macro][^mem-observation][^mem-dsl-passes][^mem-dsl-ir] Outside `@equations`, bare `E_expect` fails during sandbox evaluation with `usage/dsl-sandbox-denied` (exit `2`, `retryable = false`, `fixable_by_args = true`) and the same `fix_hint`; Mode B also tracks `LineNumberNode` positions (`current_line`) so tuple-destructuring errors report `at line N` with `usage/dsl-eval-error` (exit `2`, `retryable = false`, `fixable_by_args = true`) and a `@parameters begin ... end` hint for comma-separated assignments in `@parameters`, `@observe`, or `@priors`.[^src-dsl-sandbox][^src-error-policy][^ref-structural-dsl] Invalid `--overrides` keys on `structural.preset` throw `usage/invalid-preset-override` (exit `2`, `retryable = false`, `fixable_by_args = true`) with a single-op RFC 6902 `"move"` patch (`from` -> `path`, falling back to `"remove"` when the target key exists; edit-distance cutoff `max(3, cld(len, 2))`, `#451`).[^src-presets] Under `MacroEconometricModels.jl` `v2.2.3` (`#1178`), `_instantiate_info_decl` (`src/structural/estimation/observation.jl`) handles both `:noisy` and `:noisy_channel`, supports `precision` or `sigma_v`/`noise_std` bindings, and rejects non-finite or negative `sigma_v`/`noise_std` with `ArgumentError`; `_noisy_channel_cg_slope` (`src/structural/estimation/problem.jl`) fixes `implied_cg_slope` on `NoisyChannel` to compute effective average precision `tr(H' * robust_inv(Sigma_v) * H) / n` (returning `0.0` for zero `Sigma_v` and `inv(1e-12)` for zero `H`), while `CGTestResult` emits `meta.test_metadata` via `_GENERIC_MEM_TEST_STRUCTS` (`#448`).[^mem-observation][^mem-problem][^src-test-meta] For continuous-time `@agent` blocks, non-uniform wealth grid specifications (`GeometricGrid`, `DoubleExpGrid`, and `PowerGrid`) are honored directly via `build_grid` (`MEM v2.2.1` `#1145`).[^mem-agent-blocks] Namespace resolution splits the 48 presets: `Presets.<name>` resolves strictly to the **40** `MEM.Presets` exports (33 full models + 7 shared blocks), whereas the **8** modular DMP/SAM block constructors must be called **bare at top level** (`cobb_douglas_matching_block`, `drw_matching_block`, `dmp_labor_flow_block`, `dmp_job_creation_block`, `nash_wage_block`, `hall_wage_norm_block`, `gertler_trigari_wage_block`, `cet_alternating_offer_wage_block`) alongside pure-data helpers such as `TwoStateEmployment`, `NoisyChannel`, `EpsteinZin`, `expm1_div`, `ArellanoCost`, `QuadraticCost`, `ProportionalCost`, `RiskNeutralLender`, and `RiskAverseLender`.[^src-dsl-allowlist][^ref-structural-dsl] Finally, `structural.compile` returns a summary table rather than a handle because `CompiledEconomy` is **non-serializable** under `--save` (`data/not-serializable`, exit `3`); always persist the parent `Economy` handle instead, as documented in [handles and reproducibility](../infrastructure/handles-reproducibility.md).[^src-structural-solve][^doc-structural-macro]

# Operations and options

| Operation | CLI command | Options and defaults | Role |
|---|---|---|---|
| [structural.preset](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl) | `frdc structural preset` | `--name` (string; required unless `--list`), `--overrides` (json; ASCII preset kwargs), `--info` (json; information structure to attach), `--list` (bool, default `false`; enumerates all 48 presets/blocks and accepted `param_flag` kwargs) | Produces `Economy` or `AbstractBlock` handle (or table with `--list`); no handle input, no plot. |
| [structural.build](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl) | `frdc structural build` | Exactly one of `--dsl` (path `.jl`), `--code` (string), `--spec` (json), or `--spec-file` (path JSON); `--kind` (symbol, default `auto`; choices `auto`, `economy`, `observe`, `priors`), `--target` (string; binding selector when a DSL script defines multiple objects) | Produces `Economy`, `ObservationModel`, or `PriorSpec`/`JointPrior` handle via zero-eval sandbox or JSON IR; no handle input, no plot. |
| [structural.compile](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl) | `frdc structural compile` | `--handle` (handle, **required**; `Economy`) | Consumes `Economy` handle and returns a structural IR summary table (`n_vars`, `n_endog`, `n_shocks`, `n_eqs`, `n_blocks`, `n_params`, `compiled`); does **not** produce a handle (`CompiledEconomy` is non-serializable under `--save`), no plot. |
| [structural.observe](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_empirical.jl) | `frdc structural observe` | `--dsl` (path `.jl` `@observe`), `--code` (string), `--spec` (json), `--spec-file` (path JSON), `--observables` (array_string), `--measurement-error` (array_float; diagonal SDs), `--prefilter` (symbol, default `none`; choices `none`, `demean`, `first_diff`, `hp`, `hamilton`, `bk`), `--hp-lambda` (float, default `1600`, `> 0`) | Produces `ObservationModel` handle; no handle input, no plot. |
| [structural.information](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl) | `frdc structural information` | `--action` (symbol, default `attach`; choices `attach`, `capacity`, `cg-slope`, `implied-cg-slope`, `cg-test`), `--handle` (handle; `Economy`, `AbstractBlock`, `Shannon`, or solved RI/Dispersed/GE-RI/DSGE), `--info` (json; `full`, `shannon`, `sticky`, `cognitive`, `noisy`, or block-keyed map), `--block` (string; block name or index), `--channel` (symbol; `GERISolution`/`DispersedInfoSolution` channel), `--horizon` (int, default `1`, `>= 1`), `--weights` (array_float), `--realized` (handle), `--forecast` (handle), `--forecast-lag` (handle), `--hac-lags` (string, default `auto`; `'auto'` or int `>= 0`) | Accepts and produces handle (`with_information` on `attach`; diagnostics table on `capacity`, `cg-slope`, `implied-cg-slope`, `cg-test`); supports `plot`. |
| [structural.priors](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_empirical.jl) | `frdc structural priors` | `--dsl` (path `.jl` `@priors`), `--code` (string), `--spec` (json; supports `NormalMS`, `BetaMS`, `GammaMS`, `InvGamma1MS`, `InvGamma2MS`, `UniformMS`, standard marginals, and `"kind": "joint"` `MvNormal`), `--spec-file` (path JSON) | Produces `PriorSpec` or `JointPrior` handle; no handle input, no plot. |
| [structural.update-params](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl) | `frdc structural update-params` | `--handle` (handle, **required**; `Economy`), `--overrides` (json, **required**; non-empty `{param: float}` dict) | Accepts `Economy` handle and produces updated `Economy` handle without mutating source (reuses `GLOBAL_COMPILED_CACHE`); no plot. |

## Built-in preset catalog (48 entries: 33 models + 15 blocks)

All 48 entries returned by `frdc structural preset --list` accept ASCII `--overrides` keyword arguments.[^src-structural-solve][^ref-structural-dsl]

| Kind | Family | Count | Preset / block names |
|---|---|---|---|
| `model` | `dsge` | 1 | `smets_wouters_2007` |
| `model` | `ha` | 7 | `bewley_banks`, `dcegm_retirement`, `huggett`, `khan_thomas`, `krusell_smith`, `one_asset_hank`, `two_asset_hank` |
| `model` | `ct_olg` | 4 | `blanchard_olg`, `continuous_aiyagari`, `kmv_two_asset`, `lifecycle_olg` |
| `model` | `macro_finance` | 4 | `bansal_yaron_2004`, `basu_bundick_2017`, `caldara_ez_rbc`, `rudebusch_swanson_2012` |
| `model` | `sovereign` | 3 | `arellano_2008`, `chatterjee_eyigungor_2012`, `hatchondo_martinez_2009` |
| `model` | `sam` | 4 | `cet_2016_sam`, `dmp_hagedorn_manovskii_2008`, `dmp_shimer_2005`, `hank_sam_gkn` |
| `model` | `ri` | 3 | `luo_2008`, `mackowiak_wiederholt_2009`, `sims_2003` |
| `model` | `ge_ri` | 4 | `afrouzi_yang_2021`, `hank_ri`, `mackowiak_wiederholt_2015`, `woodford_2003` |
| `model` | `sticky_info` | 3 | `mankiw_reis_2002`, `mankiw_reis_2007`, `trabandt_2007` |
| `block` | `shared_block` (`Presets.*`) | 7 | `asset_market_block`, `bond_market_block`, `cobb_douglas_firm_block`, `credit_market_block`, `kt_wage_clearing_block`, `two_asset_firm_block`, `two_asset_market_block` |
| `block` | `sam_block` (bare in DSL) | 8 | `cet_alternating_offer_wage_block`, `cobb_douglas_matching_block`, `dmp_job_creation_block`, `dmp_labor_flow_block`, `drw_matching_block`, `gertler_trigari_wage_block`, `hall_wage_norm_block`, `nash_wage_block` |

# Examples

```bash
# Discover all 48 presets/blocks and instantiate with ASCII overrides
frdc structural preset --list
frdc structural preset --name smets_wouters_2007 --overrides '{"crpi": 1.8}' --save sw07.jld2
frdc handle show --handle sw07.jld2 --view parameters
frdc structural compile --handle sw07.jld2   # returns summary table only; do not pass --save

# Mode A JSON Economy with E_expect(...) (JSON-only) and first-class GE kwargs
frdc structural build --spec '{
  "name": "nk3",
  "linear": true,
  "parameters": {"beta": 0.99, "kappa": 0.15, "phi_pi": 1.5, "rho_a": 0.9},
  "variables": ["y", "pi_inf", "r", "a"],
  "shocks": ["eps_a"],
  "equations": [
    "y[t] = E_expect(y[t+1]) - (r[t] - E_expect(pi_inf[t+1])) + a[t]",
    "pi_inf[t] = beta * E_expect(pi_inf[t+1]) + kappa * y[t]",
    "r[t] = phi_pi * pi_inf[t]",
    "a[t] = rho_a * a[t-1] + eps_a[t]"
  ]
}' --save nk3.jld2
```

```bash
# Mode B .jl DSL (Unicode expectation operator, block @parameters, bare SAM block if composed)
frdc structural build --code '
@model TinyNK begin
    @parameters begin
        beta = 0.99
        kappa = 0.15
        phi_pi = 1.5
        rho_a = 0.8
        sigma_a = 0.01
    end
    @variables y pi_inf r a
    @shocks eps_a ~ Normal(0, sigma_a)
    @equations begin
        :is     => y[t] = 𝔼[y[t + 1]] - (r[t] - 𝔼[pi_inf[t + 1]]) + a[t]
        :nkpc   => pi_inf[t] = beta * 𝔼[pi_inf[t + 1]] + kappa * y[t]
        :taylor => r[t] = phi_pi * pi_inf[t]
        :demand => a[t] = rho_a * a[t - 1] + eps_a[t]
    end
    @steady_state begin
        y = 0.0
        pi_inf = 0.0
        r = 0.0
        a = 0.0
    end
end' --save tiny_nk.jld2

# Attach Shannon RI info, inspect capacity bits, update parameters, and define observation + priors
frdc structural information --action attach --handle nk3.jld2 --info '{"type":"shannon","cost":0.5,"units":"bits"}' --save nk3_ri.jld2
frdc structural information --action capacity --handle nk3_ri.jld2
frdc structural update-params --handle nk3.jld2 --overrides '{"phi_pi": 2.0}' --save nk3_hawk.jld2
frdc structural observe --observables y,pi_inf,r --measurement-error 0.01,0.01,0.01 --prefilter demean --save obs.jld2
frdc structural priors --spec '{"phi_pi":{"dist":"NormalMS","mean":1.5,"std":0.25},"kappa":{"dist":"BetaMS","mean":0.15,"std":0.05}}' --save priors.jld2
```

# See also

* [Perturbation, Global, OccBin, SSJ HANK, Continuous-Time, OLG, and Rational-Inattention Solvers](solvers.md) - solving `Economy` handles with steady states, 16 solvers, OccBin, SSJ Jacobians, and transitions.
* [Bayesian SMC/HMC/NUTS, GMM/SMM/IRF-Matching, DSGE-VAR, ABCD, Identification, and Smoothers](estimation-diagnostics.md) - consuming `ObservationModel` and `PriorSpec` handles in `structural.estimate`.
* [Handles, Confinement, and Reproducibility](../infrastructure/handles-reproducibility.md) - JLD2 v2 single vs bundle rules, `CompiledEconomy` non-serializability, and `FRDC_DATA_ROOT`.
* [DAG Pipelines and Parameter Sweeps](../infrastructure/dag-sweeps.md) - reusing `GLOBAL_COMPILED_CACHE` across parameter grids in `frdc sweep` and `frdc run`.
* [CLI Grammar and Envelope v2](../infrastructure/cli-grammar-envelope.md) - long-only flags, `:array_string` JSON typing, and RFC 6902 error recovery.

[^src-structural-solve]: Friedman-cli src/pillars/structural_solve.jl
[^src-structural-empirical]: Friedman-cli src/pillars/structural_empirical.jl
[^src-dsl-sandbox]: Friedman-cli src/structural/dsl_sandbox.jl
[^src-dsl-allowlist]: Friedman-cli src/structural/dsl_allowlist.jl
[^src-builders]: Friedman-cli src/structural/builders.jl
[^src-compiled-cache]: Friedman-cli src/structural/compiled_cache.jl
[^doc-structural-macro]: Friedman-cli Structural Macro & DSL guide
[^ref-structural-dsl]: Friedman-cli structural-dsl skill reference
[^src-errors]: Friedman-cli src/output/errors.jl
[^mem-agent-blocks]: MacroEconometricModels src/structural/dsl/agent_blocks.jl
[^mem-block-macro]: MacroEconometricModels src/structural/dsl/block_macro.jl
[^mem-dsl-passes]: MacroEconometricModels src/structural/dsl/passes.jl
[^mem-dsl-ir]: MacroEconometricModels src/structural/dsl/ir.jl
[^mem-observation]: MacroEconometricModels src/structural/estimation/observation.jl
[^src-error-policy]: Friedman-cli src/output/error_policy.jl source
[^src-presets]: Friedman-cli src/structural/presets.jl source
[^src-test-meta]: Friedman-cli src/output/test_meta.jl source
[^mem-problem]: MacroEconometricModels src/structural/estimation/problem.jl
