---
type: Feature
title: "Bayesian SMC/HMC/NUTS, GMM/SMM/IRF-Matching, DSGE-VAR, ABCD, Identification, and Smoothers"
description: "Production estimation across 10 MLE, Bayesian, DSGE-VAR, moment-matching, and direct RI estimators with pilot scouting, nonlinear likelihood filters, RTS smoothing, ABCD invertibility and HANK/SSJ sufficiency checks, Iskrev identification, exact sticky-info autocovariances, simulation, and predictive diagnostics."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_empirical.jl
tags: [structural, estimation, smc, smc2, hmc, nuts, dsge-var, abcd, identification, smoother, likelihood]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:34:43Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-24T00:31:44Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:02Z", method: "machine-confirmed" }
sources:
  - id: src-structural-empirical
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_empirical.jl
    title: "Friedman-cli src/pillars/structural_empirical.jl"
  - id: src-structural-analysis
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_analysis.jl
    title: "Friedman-cli src/pillars/structural_analysis.jl"
  - id: src-structural-solve
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl
    title: "Friedman-cli src/pillars/structural_solve.jl"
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
  - id: mem-agent-solvers
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/structural/dsl/agent_solvers.jl
    title: "MacroEconometricModels src/structural/dsl/agent_solvers.jl"
  - id: src-error-policy
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/error_policy.jl
    title: "Friedman-cli src/output/error_policy.jl source"
  - id: src-test-meta
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/test_meta.jl
    title: "Friedman-cli src/output/test_meta.jl source"
  - id: src-envelope
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/envelope.jl
    title: "Friedman-cli src/output/envelope.jl source"
  - id: mem-bayes-est
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/structural/dsge/bayes_estimation.jl
    title: "MacroEconometricModels src/structural/dsge/bayes_estimation.jl"
---

`structural.estimate` wraps all **10 canonical estimators** (`mle`, `rwmh`, `hmc`, `nuts`, `smc`, `smc2`, hyphenated `dsge-var`, `irf-matching`, `smm`, and `analytical-gmm`) plus **direct rational-inattention estimation** (`MEM.estimate_ri`) when `--economy` is a **single-channel LQG Shannon RI** `Economy` carrying `InformationDecl` blocks or `@optimize` info (note: `structural.information --action attach` decorates blocks via `with_information` without populating `ir.information`, and `:multiblock` presets such as `mackowiak_wiederholt_2015` and `mackowiak_wiederholt_2009` are rejected by `MEM.estimate_ri`; use a single-channel LQG RI preset such as `sims_2003` or an `@information`/`@optimize` model with no `--observe`, `--moments`, or `--problem-only`, estimator `mle` or `rwmh`, and either omitted `--priors` or RI-specific `--estimator-opts` keys `estimate_param`, `extra_params_init`, `extra_param_names`, `cov_type`, `init_param`).[^src-structural-empirical][^src-builders-solve-est] In the direct Bayesian filter/mutation/blocking path (`_se_bayes_solver`), `PFI` (`degree`, `damping`, `max_iter`, `tol`), `VFI` (`max_iter`, `tol`, `howard_steps`), and `SSJ` (`T_horizon`, `n_reduced`) are now preserved alongside `Perturbation(order > 1)` and `Projection` (`MEM v2.2.1` `#1130` multi-lag `@observe` and nonlinear/HA filtering).[^src-structural-empirical] The production workflow stages a reusable `EstimationProblem` via `--problem-only --save prob.jld2`, runs a fast `--scout` pilot check (`rwmh`/`hmc`/`nuts`: `n_draws <= 40, burnin <= 10, n_chains = 1`; `smc`: `n_smc <= 40, max_stages <= 8`; `smc2`: `n_smc <= 32, n_particles <= 64, max_stages <= 6`; `dsge-var`: `n_draws <= 40, n_particles <= 40`; `smm`: `max_iter <= 20, n_sim <= 2, T_sim <= 100`; `mle`, `irf-matching`, and `analytical-gmm` fallback: `max_iter <= 25`), and launches full runs with `--checkpoint-to ckpt.jld2 --async`, resuming `theta0` via `--resume-from ckpt.jld2` while preserving `--moments`/`--moments-vcov`.[^src-structural-empirical][^doc-structural-macro] `--parallel auto` and `threads` never load `Distributed`; `--parallel distributed` requires `>= 32 GiB` host RAM or `FRDC_WORKER_MEM_BUDGET_MB >= 750 * dist_workers` (else `usage/resource-limit-exceeded`, exit `2`) and `MacroEconometricModelsDistributedExt` (`env/distributed-unsupported`, exit `6`).[^doc-structural-macro]

Four `--estimator-opts` constructor traps trigger `usage/invalid-estimator-option` (exit `2`, `retryable = false`, `fixable_by_args = true` under `error_policy`, `#453`) with canonical single-op RFC 6902 `"move"` patches (`from` -> `path`, falling back to `"remove"` when the target key already exists in `user_opts`, `#451`; typo edit-distance cutoff `max(3, cld(len, 2))`) under `/params/estimator_opts/...`: **`hmc` / `nuts`** require `burnin` (reject `n_warmup`); **`smc`** requires `n_smc` (rejects `n_particles`); **`smc2`** accepts **both** `n_smc` (parameter particles) and `n_particles` (state particles), plus `--delayed-acceptance false|true|pf|kalman`, `--screen-method`, `--mutation`, `--block-strategy`, and `--fixed-blocks`; and **`dsge-var`** requires `n_particles` (rejects `n_smc`).[^src-builders-solve-est][^src-error-policy][^doc-footguns] For moment estimators (`irf-matching`, `smm`, `analytical-gmm`), valid `weighting` values are `identity`, `diagonal`, `two_step`, `optimal`, and `efficient`, and `--observe`/`--priors`/`--moments`/`--moments-vcov` use `:handle_or_json` (accepting handles, CSV/TSV matrices, JSON strings, or inline JSON).[^src-builders-solve-est] In `structural.likelihood`, `kalman-gradient` computes exact analytical gradients via `PartitionedLikelihood`, `whittle` evaluates frequency-domain likelihoods on `StickyInfoSolution`, and **4 nonlinear filters** (`inversion`, `qkf`, `ckf`, `tpf`) handle higher-order models — all require `--data` and accept `PerturbationSolution`, `ProjectionSolution` (`inversion`/`tpf`), `DSGESolution` (`tpf`), or `Economy` (rejecting `EstimationProblem` with `spec/wrong-handle-type`, exit `4`), and **`tpf` (`TemperedParticleFilter`) strictly requires positive `--measurement-error`** (throwing `usage/missing-required-param`, exit `2`, when omitted).[^src-structural-analysis][^doc-structural-macro]

Structural identification, invertibility, and state extraction complement estimation. `structural.abcd` extracts the ABCD state-space representation — including `SSJEconomySolution` via `to_abcd(::SSJEconomySolution)` (`MEM v2.2.1` `#1136`), with closed `--reduction` choices `predetermined`, `minimal`, or `none` (`#446` / `#82`) — and tests invertibility, shock recoverability (`--max-lead`), and forecast **sufficiency** (`--action sufficiency`, supporting `DSGESolution`, `SSJEconomySolution`, `HADSGESolution`, and `Economy` handles with horizon `--horizon`, defaulting to `40`; `FundamentalnessTestResult` and `SufficientInformationTestResult` emit `meta.test_metadata` via `_GENERIC_MEM_TEST_STRUCTS`, `#448`).[^src-structural-solve][^src-test-meta][^mem-agent-solvers] `structural.identification` runs Iskrev (2010) local-identification rank checks (`--action rank`) or searches invertible observable subsets (`--action search-observables`).[^src-structural-empirical] `structural.smoother` runs the linear Durbin-Koopman RTS state and shock smoother (`KalmanSmootherResult`, plottable with `--var-labels`), `structural.autocovariance` computes exact theoretical MA($\infty$) population autocovariances from a `StickyInfoSolution`, and `structural.simulate` generates deterministic seeded series or HA/multi-block panels (`--n-paths > 1` is restricted to sovereign default and HA/multi-block panel simulation; non-determinate `DSGESolution` handles fail with `model/dsge-solve`, exit `5`, `retryable = false`, `fixable_by_args = true`, unless `--allow-indeterminate` is passed, `MEM v2.2.1` `#1132`).[^src-structural-solve][^src-structural-analysis][^src-errors][^src-error-policy] `structural.predictive --mode check` supports `--cols` and auto-subsets multi-column `--data` by `obj.observables`, while `structural.posterior-summary` summarizes posteriors, ESS/diagnostics, prior-posterior tables, marginal likelihoods (`stored` default when omitted or `auto`, including `smc2`; or `bridge`), and posterior model probabilities.[^src-structural-empirical][^doc-footguns] Under `MacroEconometricModels.jl` `v2.2.3` (`#1178`), `_bridge_sampling_ml` catches `ArgumentError`/`DomainError` in `to_unconstrained` to drop boundary or non-finite rows and filters `log_post = result.log_posterior[keep]` to preserve row alignment with `phi`, returning `NaN` (serialized as RFC 8259 `null` with a 0-based `nonfinite` map, `#452`) if fewer than `max(20, 4 * d)` interior draws remain.[^mem-bayes-est][^src-envelope]

# Operations and options

| Operation | CLI command | Options and defaults | Role |
|---|---|---|---|
| [structural.estimate](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_empirical.jl) | `frdc structural estimate` | `--economy` (handle, **required**; `Economy`, `EstimationProblem`, or `RationalInattentionProblem`), `--data` (handle; required unless `EstimationProblem`), `--cols` (array_string), `--observe` (handle_or_json), `--priors` (handle_or_json), `--moments` (handle_or_json), `--moments-vcov` (handle_or_json), `--estimator` (symbol, default `mle`; choices `mle`, `rwmh`, `hmc`, `nuts`, `smc`, `smc2`, `dsge-var`, `irf-matching`, `smm`, `analytical-gmm`), `--estimator-opts` (json), `--filter` (symbol, default `auto`; choices `auto`, `kalman`, `inversion`, `qkf`, `ckf`, `bootstrap`, `tpf`), `--mutation` (symbol, default `rwmh`; choices `rwmh`, `mala`, `hmc`), `--delayed-acceptance` (string; choices `false`, `true`, `pf`, `kalman`), `--screen-method` (symbol; choices `pf`, `kalman`), `--block-strategy` (symbol; choices `random`, `partitioned`), `--fixed-blocks` (json; 1-based index arrays), `--solver` (string), `--solver-opts` (json), `--param-names` (array_string), `--theta0` (json), `--prefilter` (symbol; choices `none`, `demean`, `first_diff`, `hp`, `hamilton`, `bk`), `--hp-lambda` (float, default `1600`, `> 0`), `--measurement-error` (array_float), `--problem-only` (bool, default `false`), `--scout` (bool, default `false`), `--checkpoint-to` (path), `--resume-from` (path), `--parallel` (symbol, default `auto`; choices `auto`, `threads`, `distributed`), `--dist-workers` (int, default `0`, `>= 0`) | Accepts model/problem handle, produces `BayesianDSGE`, `DSGEEstimation`, `EstimationProblem`, or RI estimation handle; supports `plot`. |
| [structural.likelihood](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_analysis.jl) | `frdc structural likelihood` | `--handle` (handle, **required**; `EstimationProblem`, `Economy`, `EconomySteadyState` for `kalman-gradient`, `PerturbationSolution`, `ProjectionSolution`, `DSGESolution`, `StickyInfoSolution`), `--method` (symbol, **required**; choices `kalman-gradient`, `inversion`, `qkf`, `ckf`, `tpf`, `whittle`), `--data` (handle), `--cols` (array_string), `--observables` (array_string), `--observe` (handle_or_json), `--priors` (handle_or_json), `--param-names` (array_string), `--theta` (array_float), `--measurement-error` (array_float; **required** for `tpf`), `--filter-opts` (json), `--solver` (string) | Accepts handle, returns log-likelihood/gradient tables; no handle output, no plot. |
| [structural.smoother](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_analysis.jl) | `frdc structural smoother` | `--handle` (handle, **required**; `DSGESolution`, `EstimationProblem`, `Economy`, `DSGEStateSpace`), `--data` (handle; required unless `EstimationProblem`), `--cols` (array_string), `--observables` (array_string), `--measurement-error` (array_float), `--theta` (array_float), `--solver` (string, default `klein`) | Accepts model/problem handle, produces `KalmanSmootherResult` handle; supports `plot` (including `--var-labels`). |
| [structural.abcd](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl) | `frdc structural abcd` | `--handle` (handle, **required**; solved model incl. Sticky/Dispersed/GE-RI/`SSJEconomySolution`/HA, `ABCDSystem`, `StateSpaceModel`, `Economy`, `EstimationProblem`), `--action` (symbol, default `abcd`; choices `abcd`, `invertibility`, `recoverability`, `sufficiency`), `--observables` (array_string), `--reduction` (symbol; choices `predetermined`, `minimal`, `none`), `--tol` (float, `> 0`), `--state-trunc` (int; `StickyInfoSolution`), `--max-lead` (int; recoverability), `--horizon` (int, default `40`, `>= 1`; sufficiency) | Accepts handle, produces `ABCDSystem` or diagnostic handle; supports `plot`. |
| [structural.identification](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_empirical.jl) | `frdc structural identification` | `--handle` (handle, **required**; `Economy`, `EconomySteadyState`, `EstimationProblem`, solved DSGE/ABCD), `--action` (symbol, default `rank`; choices `rank`, `search-observables`), `--param-names` (array_string), `--theta` (array_float), `--observables` (array_string), `--n-lags` (int, default `2`, `>= 1`), `--tol-rel` (float, default `1e-08`, `> 0`), `--solver` (symbol, default `gensys`; choices `gensys`, `klein`, `blanchard_kahn`), `--k-obs` (int), `--candidates` (array_string), `--must-include` (array_string), `--max-combinations` (int, default `500`, `>= 1`) | Accepts handle, returns Iskrev rank table or invertible subset list; no handle output, supports `plot`. |
| [structural.autocovariance](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_analysis.jl) | `frdc structural autocovariance` | `--handle` (handle, **required**; `StickyInfoSolution`), `--max-lag` (int, default `20`, schema `>= 1`; handler allows `>= 0`) | Accepts `StickyInfoSolution`, returns `(lag, var_i, var_j, value)` table; no handle output, no plot. |
| [structural.simulate](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_solve.jl) | `frdc structural simulate` | `--handle` (handle, **required**; solved model, `HASteadyState`, `MultiBlockSteadyState`, `Economy`), `--periods` (int, default `100`, `>= 1`; ignored on `DynamicRISolution`), `--burn` (int, default `0`, `>= 0`; ignored on `DynamicRISolution`/`BayesianDSGE`/panel), `--antithetic` (bool, default `false`; `PerturbationSolution` only), `--levels` (bool, default `false`; Sticky/Dispersed/GE-RI only), `--n-paths` (int, default `1`, `>= 1`; sovereign default or HA/multi-block panel `N_agents`), `--allow-indeterminate` (bool, default `false`; allows non-determinate `DSGESolution` with `eu != [1, 1]`), `--block` (string; `MultiBlockSteadyState` agent block) | Accepts handle, produces `TimeSeriesData` or panel/sovereign simulation handle; supports `plot`. |
| [structural.posterior-summary](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_empirical.jl) | `frdc structural posterior-summary` | `--action` (symbol, default `summary`; choices `summary`, `diagnostics`, `table`, `model-probs`, `marginal-likelihood`), `--handle` (handle; `BayesianDSGE` or `ModelBankMember` vector), `--members` (array_string; `ModelBankMember` handles), `--prior-weights` (array_float), `--ml-method` (symbol; choices `auto`, `stored`, `bridge`), `--conf-level` (float, default `0.68`, in `(0, 1)`), `--min-ess` (float, default `400`, `> 0`) | Accepts posterior or model-bank handles, returns summary/diagnostic/table/ML/model-prob tables; no handle output, supports `plot`. |
| [structural.predictive](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/structural_empirical.jl) | `frdc structural predictive` | `--handle` (handle, **required**; `Economy` for `prior`, `BayesianDSGE` for `posterior`/`check`), `--mode` (symbol, default `check`; choices `prior`, `posterior`, `check`), `--priors` (handle_or_json; required for `prior`), `--data` (handle; optional override for `check`), `--cols` (array_string), `--n-draws` (int, default `100`, `>= 1`), `--periods` (int, default `100`, `>= 1`; `0` = in-sample for `posterior`), `--observables` (array_string), `--quantiles` (array_float, default `[0.16, 0.5, 0.84]`), `--solver` (symbol, default `gensys`; choices `gensys`, `klein`, `blanchard_kahn`) | Accepts `Economy` or `BayesianDSGE`, returns prior/posterior predictive fans or GMS check tables; no handle output, supports `plot`. |

# Examples

```bash
# 1. Stage EstimationProblem, pilot with --scout, then run SMC with checkpointing
frdc structural estimate --economy nk3.jld2 --data obs.csv --observe obs.jld2 --priors priors.jld2 --problem-only --save prob.jld2
frdc structural estimate --economy prob.jld2 --estimator smc --scout
frdc structural estimate --economy prob.jld2 --estimator smc --estimator-opts '{"n_smc": 500}' --checkpoint-to ckpt.jld2 --save post.jld2 --async
frdc structural posterior-summary --action diagnostics --handle post.jld2 --min-ess 400
frdc structural predictive --mode check --handle post.jld2 --data obs.csv --cols y,pi_inf,r

# 2. Estimator option contract traps (exact keys: burnin for HMC/NUTS, n_smc+n_particles for SMC2, n_particles for DSGE-VAR)
frdc structural estimate --economy prob.jld2 --estimator nuts --estimator-opts '{"n_draws": 1000, "burnin": 250}' --save post_nuts.jld2
frdc structural estimate --economy prob.jld2 --estimator smc2 --estimator-opts '{"n_smc": 200, "n_particles": 200}' --delayed-acceptance kalman --save post_smc2.jld2
frdc structural estimate --economy prob.jld2 --estimator dsge-var --estimator-opts '{"p": 4, "n_draws": 500, "n_particles": 100}' --save post_dv.jld2

# 3. Direct RI estimation (MEM.estimate_ri on single-channel LQG RI sims_2003) and nonlinear TPF likelihood (requires model handle, --data, and --measurement-error)
frdc structural estimate --economy sims03.jld2 --data sims03_obs.csv --estimator mle --estimator-opts '{"estimate_param": "capacity"}' --measurement-error 0.01 --save ri_est.jld2
frdc structural likelihood --handle nk3.jld2 --data obs.csv --observables y,pi_inf,r --method tpf --measurement-error 0.01,0.01,0.01 --filter-opts '{"n_particles": 200}'

# 4. ABCD sufficiency on HANK/SSJ (1 observable matching 1 shock Z), Iskrev identification, RTS smoother, and seeded simulation
frdc structural abcd --handle hank1_sol.jld2 --action sufficiency --observables Y --horizon 40
frdc structural identification --handle nk3.jld2 --action rank --observables y,pi_inf,r --n-lags 2
frdc structural smoother --handle prob.jld2 --save smooth.jld2
frdc --seed 42 structural simulate --handle nk3.jld2 --periods 200 --burn 50 --save sim.jld2
```

# See also

* [DSGE/HANK Presets, Equilibrium @model/@block/@agent DSL Sandbox, Priors, and Observation Mappings](models-dsl.md) - building `Economy`, `ObservationModel`, and `PriorSpec` handles passed to `structural.estimate`.
* [Perturbation, Global, OccBin, SSJ HANK, Continuous-Time, OLG, and Rational-Inattention Solvers](solvers.md) - computing solved DSGE, SSJ, HA, and sticky-info handles for `abcd`, `smoother`, and `autocovariance`.
* [Overwatch Daemon and Async Jobs](../infrastructure/overwatch-daemon-jobs.md) - running long `--async` SMC/SMC2/NUTS jobs safely with `job.wait`.
* [Handles, Confinement, and Reproducibility](../infrastructure/handles-reproducibility.md) - deterministic `--seed` RNG scoping and checkpoint `.jld2` persistence.
* [Data I/O and Built-In Datasets](../data/io.md) - CSV/TSV/JSON/JLD2 loaders and `:example` dataset syntax for `--data`.

[^src-structural-empirical]: Friedman-cli src/pillars/structural_empirical.jl
[^src-structural-analysis]: Friedman-cli src/pillars/structural_analysis.jl
[^src-structural-solve]: Friedman-cli src/pillars/structural_solve.jl
[^src-builders-solve-est]: Friedman-cli src/structural/builders_solve_est.jl
[^doc-structural-macro]: Friedman-cli Structural Macro & DSL guide
[^doc-footguns]: Friedman-cli Footguns & Automated Recovery
[^src-errors]: Friedman-cli src/output/errors.jl
[^mem-agent-solvers]: MacroEconometricModels src/structural/dsl/agent_solvers.jl
[^src-error-policy]: Friedman-cli src/output/error_policy.jl source
[^src-test-meta]: Friedman-cli src/output/test_meta.jl source
[^src-envelope]: Friedman-cli src/output/envelope.jl source
[^mem-bayes-est]: MacroEconometricModels src/structural/dsge/bayes_estimation.jl
