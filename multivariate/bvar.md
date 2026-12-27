---
type: Feature
title: "Bayesian VAR, Time-Varying Parameter VAR, and Mixed-Frequency VAR"
description: "Bayesian VAR estimation with diffuse or GLP-optimized Minnesota priors, Primiceri TVP-VAR with stochastic volatility, and Durbin-Koopman mixed-frequency Bayesian VARs."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_estimate.jl
tags: [bvar, minnesota-prior, glp, tvpvar, mfvar, stochastic-volatility, bayesian, frdc]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:44:00Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:07Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
sources:
  - id: pillar-mve
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_estimate.jl
    title: "Friedman-cli src/pillars/multivariate_estimate.jl"
  - id: pillar-mvi
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_identify.jl
    title: "Friedman-cli src/pillars/multivariate_identify.jl"
  - id: doc-quickref
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/docs/src/quickref.md
    title: "Friedman-cli Agent Quickref"
  - id: src-post-est
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/post_estimation.jl
    title: "Friedman-cli src/pillars/post_estimation.jl"
  - id: src-post-est-h
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/post_estimation_helpers.jl
    title: "Friedman-cli src/pillars/post_estimation_helpers.jl"
  - id: mem-mfvar
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/5581f91e/src/multivariate/bvar/mfvar.jl
    title: "MacroEconometricModels src/multivariate/bvar/mfvar.jl"
  - id: mem-bvar-irf
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/5581f91e/src/multivariate/innovation/irf.jl
    title: "MacroEconometricModels src/multivariate/innovation/irf.jl"
  - id: mem-bvar-fevd
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/5581f91e/src/multivariate/innovation/fevd.jl
    title: "MacroEconometricModels src/multivariate/innovation/fevd.jl"
---

Choose `estimate.multivariate.bvar` when frequentist [VAR](var.md) parameter counts strain finite macroeconomic samples or when downstream inference requires posterior parameter draws for [economic SVAR](svar-economic.md) Bayesian identification (`identify.arias-bayesian`, `identify.robust-bayes`).[^pillar-mve][^pillar-mvi] It defaults to `--prior diffuse` and `--sampler direct` (exact i.i.d. Normal-Inverse-Wishart draws; switch to `--sampler gibbs` for two-block Gibbs sampling with `--burnin` and `--thin`).[^pillar-mve] With `--prior minnesota`, `frdc` applies Giannone-Lenza-Primiceri (GLP) marginal-likelihood hyperparameter optimization by default (`--hyperopt glp`; alternatively `grid`), or accepts an explicit JSON override object via `--hyper` with keys `tau`, `decay`, `lambda`, `mu`, and `omega`—noting that `tau` parameterizes **inverse** overall tightness (larger `tau` imposes looser shrinkage).[^pillar-mve]

Use `estimate.multivariate.tvpvar` when monetary transmission or shock volatilities shift across structural regimes (for example, pre- versus post-Volcker samples).[^pillar-mve] It implements Primiceri's state-space drifting-coefficient and stochastic-volatility Gibbs sampler, with independent `--tvp` (default `true`) and `--sv` (default `true`) toggles, automatic training-sample sizing (`--n-train 0`), and random-walk innovation scales `--k-q` (`0.01`), `--k-s` (`0.1`), and `--k-w` (`0.01`).[^pillar-mve] Because MCMC draws are heavier than direct conjugate sampling, keep `--seed` explicit for reproducibility and submit long chains via `job.submit` under Overwatch if needed (see [Overwatch, Daemon, and Async Jobs](../infrastructure/overwatch-daemon-jobs.md)).

Use `estimate.multivariate.mfvar` when high-frequency indicators (e.g., monthly industrial production or inflation) must be combined directly with lower-frequency aggregates (e.g., quarterly GDP) without pre-aggregating away timely signals.[^pillar-mve] It runs a Durbin-Koopman simulation-smoother Gibbs sampler with `--prior minnesota` (default, or `diffuse`), 1-based `--low-freq` column indices identifying the low-frequency series, `--freq-ratio` (default `3` for monthly-to-quarterly), and temporal aggregation rule `--aggregation` (`growth` default, `flow`, `average`, or `stock`).[^pillar-mve] `MFVARPosterior` handles now support `fevd` and `hd` (`historical_decomposition`) at the high frequency alongside `irf` and `forecast.run` (forwarding parameter draws and the posterior-mean latent path via `_mf_as_bvar`), with deterministic `--seed` (`ctx.rng`) forwarding in `post_estimation_helpers.jl`.[^mem-mfvar][^src-post-est][^src-post-est-h] For Bayesian set-identified `BVARPosterior` `irf` and `fevd`, Antolín-Díaz and Rubio-Ramírez (2018) narrative importance weights (`n_narrative_sims`, defaulting to `200` on the direct `method=:sign|:narrative` path and `1000` on `identify.arias-bayesian` / `restrictions` paths) are supported, and `frdc irf` whitelists `:n_narrative_sims` for `method=narrative` via `--extra`.[^mem-bvar-irf][^mem-bvar-fevd][^src-post-est-h] Bayesian posterior summaries and downstream `irf`/`fevd`/`hd`/`forecast` intervals follow the `frdc` `68%` Bayesian default convention.[^doc-quickref]

# Operations and options

All three operations accept `--data` (`handle`, **req**), `--cols` (`array_string`), `--frequency` (`daily|weekly|monthly|quarterly|semiannual|yearly|mixed|other`, default `quarterly`), and `--date-col` (`string`), produce serializable posterior handles via `--save`, and support `plot` (`supports_plot=true`).[^pillar-mve]

| Operation | CLI invocation | Options (exact `--kebab-case`, type, default, choices/bounds) | Upstream / Handle & Plot |
|---|---|---|---|
| [estimate.multivariate.bvar](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate bvar` | `--data` (`handle`, **req**); `--cols` (`array_string`); `--frequency` (`symbol`, `quarterly`, 8 freq choices); `--date-col` (`string`); `--lags` (`int`, `2`, `>=1`); `--n-draws` (`int`, `1000`, `>=1`); `--sampler` (`symbol`, `direct`, `direct\|gibbs`); `--burnin` (`int`, `0`, `>=0`); `--thin` (`int`, `1`, `>=1`); `--prior` (`symbol`, `diffuse`, `diffuse\|minnesota`); `--hyperopt` (`symbol`, `glp`, `glp\|grid`); `--hyper` (`json`, `{tau, decay, lambda, mu, omega}`) | `estimate_bvar` · produces `BVARPosterior` handle, `supports_plot=true` |
| [estimate.multivariate.tvpvar](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate tvpvar` | `--data` (`handle`, **req**); `--cols` (`array_string`); `--frequency` (`symbol`, `quarterly`, 8 freq choices); `--date-col` (`string`); `--lags` (`int`, `2`, `>=1`); `--tvp` (`bool`, `true`); `--sv` (`bool`, `true`); `--n-draws` (`int`, `2000`, `>=1`); `--burnin` (`int`, `1000`, `>=0`); `--thin` (`int`, `1`, `>=1`); `--n-train` (`int`, `0`, `>=0`, `0`=auto); `--k-q` (`float`, `0.01`, `>0`); `--k-s` (`float`, `0.1`, `>0`); `--k-w` (`float`, `0.01`, `>0`) | `estimate_tvpvar` · produces `TVPVARPosterior` handle, `supports_plot=true` |
| [estimate.multivariate.mfvar](https://github.com/FriedmanJP/Friedman-cli/blob/62618d9d/src/pillars/multivariate_estimate.jl) | `frdc estimate multivariate mfvar` | `--data` (`handle`, **req**); `--cols` (`array_string`); `--frequency` (`symbol`, `quarterly`, 8 freq choices); `--date-col` (`string`); `--lags` (`int`, `2`, `>=1`); `--low-freq` (`array_int`, `[]`, 1-based indices); `--freq-ratio` (`int`, `3`, `>=1`); `--aggregation` (`symbol`, `growth`, `growth\|flow\|average\|stock`); `--n-draws` (`int`, `1000`, `>=1`); `--burnin` (`int`, `500`, `>=0`); `--prior` (`symbol`, `minnesota`, `minnesota\|diffuse`); `--hyper` (`json`, Minnesota hyperparameters) | `estimate_mfvar` · produces `MFVARPosterior` handle, `supports_plot=true` |

# Examples

```bash
# 1. Minnesota BVAR(2) with automatic GLP hyperparameter optimization
frdc --seed 42 estimate multivariate bvar --data :denmark --cols LRM,LRY,IBO,IDE \
  --lags 2 --prior minnesota --hyperopt glp --n-draws 1000 --save bvar_glp.jld2

# 2. Minnesota BVAR(2) with explicit hyperparameter overrides and Bayesian IRF
frdc --seed 42 estimate multivariate bvar --data :denmark --cols LRM,LRY,IBO,IDE \
  --lags 2 --prior minnesota --hyper '{"tau":0.2,"decay":1.0}' --n-draws 500 --save bvar_fix.jld2
frdc --horizons 0,1,4,8 irf --handle bvar_glp.jld2 --horizons 16 --method cholesky

# 3. Primiceri TVP-VAR-SV (compact chain; raise draws or use job submit for production)
frdc --seed 42 estimate multivariate tvpvar --data :denmark --cols LRM,LRY,IBO \
  --lags 1 --tvp --sv --n-draws 500 --burnin 200 --n-train 15 --save tvpvar.jld2

# 4. Mixed-frequency BVAR on a synthetic 2-monthly + 1-quarterly panel (column 3 = low-freq; A sets latent factor count)
frdc --seed 42 data simulate --dgp mixed_frequency_panel --n-obs 60 --burn 10 \
  --dgp-params '{"nM":2,"nQ":1,"A":[[0.7]]}' --save mf_data.jld2
frdc --seed 42 estimate multivariate mfvar --data mf_data.jld2 --frequency monthly \
  --lags 2 --low-freq 3 --freq-ratio 3 --aggregation growth --n-draws 500 --burnin 200 --save mfvar.jld2
frdc --seed 42 fevd --handle mfvar.jld2 --horizons 12
frdc --seed 42 hd --handle mfvar.jld2
```

# See also

* [Reduced-Form VAR, Recursive Quantile VAR, and Lag-Order Selection](var.md) - frequentist OLS VAR baseline and common-sample lag selection.
* [Economic SVAR Identification: Zero, Long-Run, Sign, Narrative, Proxy, and Max-Share](svar-economic.md) - `identify.arias-bayesian` and `identify.robust-bayes` consuming `BVARPosterior` handles.
* [Mixed-Frequency Nowcasting](nowcast.md) - Kalman-EM nowcasting DFM, bridge equations, and real-time `nowcast.news` updates.
* [IRFs, FEVD, Historical Decomposition, Forecasting, and Growth-at-Risk](innovation-forecast.md) - Bayesian predictive `forecast.run`, `forecast.conditional`, and posterior innovation accounting.
* [Overwatch, Daemon, and Async Jobs](../infrastructure/overwatch-daemon-jobs.md) - detached execution for long MCMC chains.

[^pillar-mve]: Friedman-cli src/pillars/multivariate_estimate.jl
[^pillar-mvi]: Friedman-cli src/pillars/multivariate_identify.jl
[^doc-quickref]: Friedman-cli Agent Quickref
[^src-post-est]: Friedman-cli src/pillars/post_estimation.jl
[^src-post-est-h]: Friedman-cli src/pillars/post_estimation_helpers.jl
[^mem-mfvar]: MacroEconometricModels src/multivariate/bvar/mfvar.jl
[^mem-bvar-irf]: MacroEconometricModels src/multivariate/innovation/irf.jl
[^mem-bvar-fevd]: MacroEconometricModels src/multivariate/innovation/fevd.jl
