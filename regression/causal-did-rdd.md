---
type: Feature
title: "Staggered Difference-in-Differences, Event-Study LP-DiD, HonestDiD, Bacon, Propensity, and RDD"
description: "Staggered DiD (TWFE, Callaway-Sant'Anna, Sun-Abraham, BJS, dCDH), dynamic event-study and LP-DiD estimators, Goodman-Bacon and Rambachan-Roth HonestDiD sensitivity checks, propensity scores, and sharp/fuzzy RDD under a 90% micro CI default."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl
tags: [regression, did, lp-did, honest-did, bacon, rdd, propensity-score, causal]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:22Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-24T00:31:43Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:48:35Z", method: "machine-confirmed" }
sources:
  - id: src-reg-panel-gmm
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl
    title: "Friedman-cli src/pillars/regression_panel_gmm.jl source"
  - id: src-reg-cross
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl
    title: "Friedman-cli src/pillars/regression_cross.jl source"
  - id: src-container-hints
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/io/container_hints.jl
    title: "Friedman-cli src/io/container_hints.jl source"
  - id: src-report-norm
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/report_normalize.jl
    title: "Friedman-cli src/output/report_normalize.jl source"
  - id: src-did-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/did_views.jl
    title: "Friedman-cli src/output/did_views.jl source"
  - id: src-model-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/model_views.jl
    title: "Friedman-cli src/output/model_views.jl source"
  - id: src-plot-transforms
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/plotting/plot_transforms.jl
    title: "Friedman-cli src/plotting/plot_transforms.jl source"
  - id: mem-did-types
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/regression/causal/did/types.jl
    title: "MacroEconometricModels.jl src/regression/causal/did/types.jl"
  - id: mem-did-cs
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/regression/causal/did/callaway_santanna.jl
    title: "MacroEconometricModels.jl src/regression/causal/did/callaway_santanna.jl"
  - id: mem-did-twfe
    resource: https://github.com/FriedmanJP/MacroEconometricModels.jl/blob/fe75bc63/src/regression/causal/did/twfe.jl
    title: "MacroEconometricModels.jl src/regression/causal/did/twfe.jl"
  - id: doc-recipes
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/recipes.md
    title: "Friedman-cli canonical agent recipes"
  - id: doc-datasets
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/presets-and-datasets.md
    title: "Friedman-cli presets and bundled datasets reference"
---

Every CI-bearing causal inference and sensitivity estimator in this concept adopts the **micro `90%` confidence-interval default** (`--conf-level 0.9`, overridable via `--conf-level 0.95`).[^src-reg-panel-gmm][^src-reg-cross] Choose your DiD estimator by treatment structure and heterogeneity risk: run `regression.bacon` first to diagnose whether naive two-way fixed effects (`estimate.regression.did --method twfe`) assigns negative weights via already-treated controls.[^src-reg-panel-gmm] For absorbing staggered adoption, use `estimate.regression.did` with `callaway_santanna` (group-time ATT with `--control-group never_treated|not_yet_treated` and `--base-period varying|universal`; under `MacroEconometricModels` `v2.2.2`, `DIDResult` computes simultaneous Mammen multiplier-bootstrap sup-`t` uniform confidence bands at estimation time and rescales alternate `level` values in `confint` via deterministic Gaussian-multiplier sup-`t` draws, deduplicates identical `Dependent variable`/`Outcome` headers in text reports, and strips unestimated zero-padded horizons when plotting), `sun_abraham` (interaction-weighted cohorts), or `bjs` (Borusyak-Jaravel-Spiess imputation); for reversible or multi-period switching treatments, pick `did_multiplegt` (de Chaisemartin-D'Haultfoeuille with `--n-boot 200`).[^src-reg-panel-gmm][^mem-did-types][^src-report-norm][^src-plot-transforms]

Compare the two dynamic local-projection DiD ops carefully: `estimate.regression.did-event-study` runs lightweight dynamic local projections with lagged outcome controls (`--lags 4`, returning `EventStudyLP`), whereas `estimate.regression.did-lp` implements full Dube-Girardi-Jorda-Taylor LP-DiD (returning `LPDiDResult`) with clean-control filtering (`--control-group all|never_treated|not_yet_treated`), `--treatment-type` (`absorbing`, `non_absorbing`, `one_off` plus `--stabilization-window` and `--first-treat-only`), `--pre-mean-diff`, variance `--reweight`, `--balanced-composition`, and optional `--post-pooled`/`--pre-pooled` windows.[^src-reg-panel-gmm] `DIDResult`, `EventStudyLP`, and `LPDiDResult` handles all feed directly into `regression.honest-did` for Rambachan-Roth parallel-trends sensitivity bounds under relative-magnitudes (`--restriction rm`, `--m-bar 1`) or smoothness (`--restriction sd`, `--m-bound 0`), and `honest-did` also accepts raw `--betahat`, `--sigma`, `--num-pre`, and `--num-post` inputs when no handle is present (at least one pre-treatment coefficient before reference period `-1` is required, so pass `--leads >= 2` when using `estimate.regression.did`, which defaults to `--leads 0`).[^src-reg-panel-gmm]

All five CI-bearing operations default to the micro 90% CI where supported; in `frdc v2.1.2` (`MacroEconometricModels v2.2.3`), `estimate.regression.did` adds `--cband` (default `true` for simultaneous Mammen sup-`t` uniform bands on `callaway_santanna`, or `false` for pointwise normal `z`-bands in JSON while any saved `.jld2` retains the fitted `DIDResult` with simultaneous bands; other estimators warn that `--cband false` has no effect) and `--aggregate` (`dynamic` default, `simple`, `group`, `calendar`, or `all`).[^src-reg-panel-gmm][^src-did-views] Non-`dynamic` CS aggregate views emit cohort-size-weighted point estimates with `null` `std_error`/`stat`/`p_value`/CIs plus an `envelope.warnings` entry noting that DR influence-function SEs await upstream `MEM#1184`; passing `--aggregate != dynamic` on non-CS methods warns and returns dynamic event-time output.[^src-reg-panel-gmm][^src-did-views] `DIDResult` emits `result` (with `TablePayload` `conf_level`, `band_type` `"uniform"` or `"pointwise"`, and `crit_value`), `overall` (`pointwise` `z` band), and axis-safe `group_time_att` (`calendar_time` for `callaway_santanna`/`bjs`, `event_time` otherwise, adding `n_cohort` when CS aggregates are requested), while `RDDResult`, `LPDiDResult` (with `pooled` and `fit`), `EventStudyLP` (`fit`), and `HonestDiDResult` (`band_type` `"robust_rm"`/`"robust_sd"`, `conf_level`, and `fit`) expose multi-view tables.[^src-did-views][^src-model-views] Under `MacroEconometricModels v2.2.3`, all four staggered-DiD estimators (`twfe`, `callaway_santanna`, `sun_abraham`, `bjs`) space event-time grids by panel cadence `dt` (`reference_period = -dt`), `twfe` double-demeaning uses Irons-Tuck accelerated `absorb_fe` (`max_iter=2000`, `tol=1e-12`), and unobserved `callaway_santanna` horizons (keeping `reference_period = -dt` under `:universal`) are flagged in `DIDResult.omitted` with `NaN` ATT/SE/CIs — serialized in JSON as RFC 8259 `null` with 0-based `nonfinite` entries, exposed via `_enrich_omitted_and_se_guard(r, ct; skip_zero_se_mask = ref_mask)` (adding `omitted` and emitting zero-SE warnings on active non-reference rows, without calling `warn_omitted_collinear_terms!`), and dropped before plotting by `_strip_unestimated_did_horizons`.[^mem-did-cs][^mem-did-twfe][^src-did-views][^src-model-views][^src-plot-transforms]

For cross-sectional identification, `estimate.regression.rdd` fits sharp or fuzzy (`--fuzzy`) local-polynomial regression discontinuity designs using `triangular` (default), `epanechnikov`, or `uniform` kernels (`--cutoff`, `--poly-order` default `1`, optional `--bandwidth` and `--bias-bandwidth`), matching the bundled `:head_start_rd` benchmark (`povrate60` cutoff `59.1984`).[^src-reg-cross][^doc-datasets] `estimate.regression.propensity-score` strictly validates finite binary `{0, 1}` treatment observations (`data/validation`, exit `3` via `_strict_binary_treatment`) and returns a table (no saved handle, no plot) of fitted logit or probit treatment propensity scores.[^src-reg-cross][^src-container-hints] `EventStudyLP`, `LPDiDResult`, and `RDDResult` handles all accept `report --conf-level` while preserving their stored estimation-time confidence levels by default. Pair dynamic DiD handles with `test.pretrend` and `test.negative-weights` in [specification and IV tests](../teststat/specification-iv.md) and see `:mpdta` in canonical recipes.[^doc-recipes]

# Operations and options

| Operation (`op.id`) | CLI command | Key flags (defaults, choices, bounds) | Handle / Plot |
| :--- | :--- | :--- | :--- |
| [estimate.regression.did](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc estimate regression did` | `--data` (REQ), `--outcome` (REQ), `--treatment` (REQ), `--id-col`, `--time-col`, `--cohort-col`, `--method` (`twfe`; `twfe`/`callaway_santanna`/`sun_abraham`/`bjs`/`did_multiplegt`), `--leads` (`0`, `>=0`), `--horizon` (`5`, `>=1`), `--covariates` (`[]`), `--control-group` (`never_treated`; `never_treated`/`not_yet_treated`), `--cluster` (`unit`; `unit`/`time`/`twoway`), `--conf-level` (`0.9`, `(0,1)`), `--n-boot` (`200`, `>=1`: CS uniform bands and `did_multiplegt` SEs), `--base-period` (`varying`; `varying`/`universal`), `--collinearity` (`omit`; `omit`/`error`), `--cband` (`true`: CS simultaneous sup-`t` vs `false` pointwise `z`), `--aggregate` (`dynamic`; `dynamic`/`simple`/`group`/`calendar`/`all`) | Produces `DIDResult`; plot |
| [estimate.regression.did-event-study](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc estimate regression did-event-study` | `--data` (REQ), `--outcome` (REQ), `--treatment` (REQ), `--id-col`, `--time-col`, `--cohort-col`, `--horizon` (`5`, `>=1`), `--leads` (`3`, `>=0`), `--lags` (`4`, `>=1`), `--covariates` (`[]`), `--cluster` (`unit`; `unit`/`time`/`twoway`), `--conf-level` (`0.9`, `(0,1)`) | Produces `EventStudyLP`; plot |
| [estimate.regression.did-lp](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc estimate regression did-lp` | `--data` (REQ), `--outcome` (REQ), `--treatment` (REQ), `--id-col`, `--time-col`, `--cohort-col`, `--horizon` (`5`, `>=1`), `--leads` (`3`, `>=0`), `--y-lags` (`0`, `>=0`), `--dy-lags` (`0`, `>=0`), `--covariates` (`[]`), `--control-group` (`all`; `all`/`never_treated`/`not_yet_treated`), `--treatment-type` (`absorbing`; `absorbing`/`non_absorbing`/`one_off`), `--stabilization-window`, `--first-treat-only` (`false`), `--pre-mean-diff`, `--reweight` (`false`), `--balanced-composition` (`false`), `--cluster` (`unit`; `unit`/`time`/`twoway`), `--conf-level` (`0.9`, `(0,1)`), `--output` (`both`; `both`/`event`/`pooled`), `--post-pooled` (`[h1,h2]`), `--pre-pooled` (`[l1,l2]`) | Produces `LPDiDResult`; plot |
| [regression.bacon](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc regression bacon` | `--data` (REQ), `--outcome` (REQ), `--treatment` (REQ), `--id-col`, `--time-col`, `--cohort-col` | Produces handle; plot |
| [regression.honest-did](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_panel_gmm.jl) | `frdc regression honest-did` | `--handle` (`DIDResult`/`EventStudyLP`/`LPDiDResult`) or raw `--betahat`+`--sigma`+`--num-pre` (`>=0`)+`--num-post` (`>=0`), `--l-vec`, `--restriction` (`rm`; `rm`/`sd`), `--m-bar` (`1`, `>0`), `--m-bound` (`0`), `--conf-level` (`0.9`, `(0,1)`) | Accepts/produces handle; plot |
| [estimate.regression.propensity-score](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression propensity-score` | `--data` (REQ), `--treatment` (REQ), `--covariates`, `--method` (`logit`; `logit`/`probit`) | Table only; no plot |
| [estimate.regression.rdd](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/regression_cross.jl) | `frdc estimate regression rdd` | `--data` (REQ), `--depvar` (REQ), `--running` (default col 2), `--cutoff` (`0`), `--fuzzy`, `--kernel` (`triangular`; `triangular`/`epanechnikov`/`uniform`), `--poly-order` (`1`, schema `>=0`, description `p >= 1`), `--bandwidth` (`>0`), `--bias-bandwidth` (`>0`), `--conf-level` (`0.9`, `(0,1)`) | Produces handle; plot |

# Examples

```bash
# Callaway-Sant'Anna staggered DiD on :mpdta (90% CI default) with pointwise z-bands / aggregates + HonestDiD
frdc estimate regression did --data :mpdta --outcome lemp --treatment first_treat \
  --method callaway_santanna --leads 2 --no-cband --aggregate all --save did_cs.jld2
frdc regression honest-did --handle did_cs.jld2 --restriction rm --m-bar 1.0

# Goodman-Bacon decomposition and reweighted LP-DiD on synthetic staggered_did data (varnames: y, D)
frdc --seed 7 data simulate --dgp staggered_did --n-obs 9 --n-units 30 --dgp-params '{"cohorts":[4,7]}' --save sdid.jld2
frdc regression bacon --data sdid.jld2 --outcome y --treatment D
frdc estimate regression did-lp --data sdid.jld2 --outcome y --treatment D \
  --horizon 2 --leads 2 --reweight --save lpdid.jld2

# Sharp Head Start RDD at the 59.1984% poverty-rate cutoff
frdc estimate regression rdd --data :head_start_rd --depvar mort_hs \
  --running povrate60 --cutoff 59.1984 --kernel triangular --save hs_rdd.jld2
```

# See also

* [Fixed-Effects, Random-Effects, First-Difference, Panel IV, and Binary Panel Estimators](panel.md) - standard panel FE/RE/HDFE and dynamic GMM models.
* [Local Projections](../multivariate/local-projections.md) - time-series Jorda local projections sharing LP estimation concepts.
* [Specification and IV Tests](../teststat/specification-iv.md) - `test.pretrend` and `test.negative-weights` checks on DiD/LP handles.
* [Reporting and Plotting](../infrastructure/reporting-plotting.md) - event-study SVG plots and `90%` micro CI reporting.

[^src-reg-panel-gmm]: Friedman-cli src/pillars/regression_panel_gmm.jl source
[^src-reg-cross]: Friedman-cli src/pillars/regression_cross.jl source
[^src-container-hints]: Friedman-cli src/io/container_hints.jl source
[^src-report-norm]: Friedman-cli src/output/report_normalize.jl source
[^src-did-views]: Friedman-cli src/output/did_views.jl source
[^src-model-views]: Friedman-cli src/output/model_views.jl source
[^src-plot-transforms]: Friedman-cli src/plotting/plot_transforms.jl source
[^mem-did-types]: MacroEconometricModels.jl src/regression/causal/did/types.jl
[^mem-did-cs]: MacroEconometricModels.jl src/regression/causal/did/callaway_santanna.jl
[^mem-did-twfe]: MacroEconometricModels.jl src/regression/causal/did/twfe.jl
[^doc-recipes]: Friedman-cli canonical agent recipes
[^doc-datasets]: Friedman-cli presets and bundled datasets reference
