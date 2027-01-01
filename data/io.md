---
type: Feature
title: "Dataset Loading, Export, Simulation, and Analytic Truths"
description: "Typed tabular and JLD2 ingestion, RFC-4180 export, offline loading of twenty-three bundled benchmark datasets, deterministic simulation across thirty-six DGPs, and eight closed-form analytical truth oracles."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl
tags: [data, io, datasets, export, simulation, dgp, truth-oracles]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:47:44Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:48:28Z", method: "machine-confirmed" }
sources:
  - id: src-data
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl
    title: "Friedman-cli src/pillars/data.jl source"
  - id: src-data-simulate
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_simulate.jl
    title: "Friedman-cli src/pillars/data_simulate.jl source"
  - id: src-container-hints
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/io/container_hints.jl
    title: "Friedman-cli src/io/container_hints.jl source"
  - id: ref-presets-datasets
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/reference/presets-and-datasets.md
    title: "Presets, Datasets & Structural Catalog reference"
  - id: doc-quickref
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/quickref.md
    title: "Friedman-cli Quick Reference"
  - id: doc-footguns
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/footguns-and-recovery.md
    title: "Friedman-cli Footguns and Recovery guide"
  - id: src-error-policy
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/error_policy.jl
    title: "Friedman-cli src/output/error_policy.jl source"
  - id: src-parser
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/cli/parser.jl
    title: "Friedman-cli src/cli/parser.jl source"
  - id: src-bounds
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/registry/bounds.jl
    title: "Friedman-cli src/registry/bounds.jl source"
  - id: src-envelope
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/envelope.jl
    title: "Friedman-cli src/output/envelope.jl source"
  - id: cat-search
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/schema/search_catalog.toml
    title: "Friedman-cli schema/search_catalog.toml catalog"
---

All empirical and simulation pipelines in `frdc` begin by materializing a typed `MacroEconometricModels` container—`TimeSeriesData`, `PanelData`, `CrossSectionData`, or `IOData`—from local files, existing [JLD2 v2 handles](../infrastructure/handles-reproducibility.md), offline benchmark archives, or deterministic synthetic generators.[^src-data][^doc-quickref] `data.load` ingests delimited text (`.csv`, `.tsv`, or custom `--delimiter`), JSON, or JLD2 sources under `FRDC_DATA_ROOT` path confinement and assigns calendar or panel metadata (`--frequency`, `--date-col`, `--id-col`, `--time-col`, `--cohort-col`), while `data.export` writes any handle's primary or `--view`-selected table atomically via a staged temporary file to RFC-4180 CSV, TSV, or JSON without external writer dependencies—emitting RFC 8259 `null` for non-finite floats by default in JSON mode (`write_json_value(..., nonfinite = :null)`; Envelope v2 tables pair `null` with a 0-based `nonfinite` side-channel, `#452`).[^src-data][^src-envelope]

For reproducible benchmarking and offline smoke tests, `data.example` exposes all 23 bundled dataset identifiers (backed by 20 archive files), including multi-year BEA input-output tables (`--year 2017` or `2022`) and multi-frequency Census releases (`--frequency quarterly`).[^src-data][^ref-presets-datasets] A critical syntax distinction governs these identifiers across the CLI: pass bare names (`--dataset denmark`) to `data.example`, whereas every compute or inspection operation accepting `--data` or `--handle` requires a leading colon (`--data :denmark`, `--handle :mpdta`); in `frdc` v2.1.2, all **59** handle-taking `data.*` ops (every `data.*` op declaring `--handle` without a native `--data` parameter, excluding `data.example`, `data.load`, `data.align`, `data.pool-mi`, `data.simulate`, `data.truth`, and `data.compose-transforms`) accept `--data` seamlessly as an alias for `--handle` (passing both throws `usage/conflicting-options`, exit `2`, `retryable = false`, `fixable_by_args = true`, with `[{"op": "remove", "path": "/params/data"}]`), while `frdc data list` fails with `usage/unknown-command` (exit `2`, `retryable = false`, `fixable_by_args = true`) ranking `data.example --list` #1 via the `schema/search_catalog.toml` `"data list"` alias (`priority = 95`, matched in `strict_aliases` with `append_patch_for_op` emitting both patch ops when `frdc_search.sqlite` is present) or the `_rank_prefix_flag_candidates` fallback when SQLite has no strong match (`replace /op -> "data.example"`, `add /params/list -> true`).[^src-parser][^src-bounds][^cat-search] Additionally, `src/io/container_hints.jl` emits `data/not-found` diagnostics (exit `3`, `retryable = false`, `fixable_by_args = true` under `error_policy`) with an RFC 6902 patch (`replace /params/<field> -> ":denmark"`) when a bare dataset name omits the colon, suggests `frdc residuals --handle <ref> --save resid.jld2` when a fitted model handle exposing `residuals` is passed to a raw-data input, parses inline rectangular 2D numeric JSON matrices (rejecting empty or ragged rows with `data/invalid-matrix`, exit `3`), and assigns `MEM.xtset`-matching calendar-step `time_id` spacing (for example, `2020Q1, 2020Q2, 2020Q4 -> [1, 2, 4]`, plus ISO dates, business-daily weekdays, weekly Mondays, monthly/semiannual/yearly labels, and chronological sorting) in `load_panel_input`.[^src-container-hints][^src-error-policy][^doc-footguns]

Monte Carlo validation pairs `data.simulate`—wrapping all 36 `dgp_*` generators with context-scoped deterministic RNG controlled via the global leading `--seed` flag—with `data.truth`, which evaluates all 8 closed-form `true_*` population oracles directly to Envelope v2 tables for zero-mock error measurement against [VAR](../multivariate/var.md), [ARMA](../timeseries/arima.md), [discrete-choice](../regression/discrete-count.md), and [mixed-frequency nowcasting](../multivariate/nowcast.md) estimators.[^src-data-simulate][^ref-presets-datasets] `data.simulate` rejects a `seed` entry inside `--dgp-params` (forcing reproducibility through `--seed`), routes `--n-obs` to `T`, `N`, or `n_draws` depending on the DGP signature, supports automatic dimension resizing for `var --n-vars`, and warns instead of failing if `--n-units`, `--burn`, or `--kind` does not apply to the chosen DGP; `data.truth` rejects any parameter supplied simultaneously via a CLI flag and inside `--spec`.[^src-data-simulate]

# Operations and options

| Operation | CLI Command | Options (type, req/opt, default, choices/bounds) | Handle / Plot |
|---|---|---|---|
| [data.example](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl) | `frdc data example` | `--dataset` (`string`, opt, 23 bundled names; required unless `--list`); `--list` (`bool`, opt, `false`); `--year` (`int`, opt, e.g. `2017`/`2022` for `bea_io`); `--frequency` (`string`, opt, `daily`/`monthly`/`quarterly`/`yearly`). Upstream: `load_example`. | Produces handle; plot supported. |
| [data.export](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl) | `frdc data export` | `--handle` (`handle`, req); `--out` (`path`, req, `.csv`/`.tsv`/`.json`, confined to `FRDC_DATA_ROOT`); `--export-format` (`symbol`, opt, `csv`/`tsv`/`json`, inferred from `--out` if omitted); `--view` (`string`, opt, named table view); `--delimiter` (`string`, opt, CSV/TSV delimiter override). | Accepts handle; no output handle; no plot. |
| [data.load](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data.jl) | `frdc data load` | `--path` (`path`, req, `.csv`/`.tsv`/`.json`/`.jld2`, `:example`, or `$node`); `--kind` (`string`, opt, `"timeseries"`, `timeseries`/`panel`/`cross-section`/`io`); `--cols` (`array_string`, opt); `--frequency` (`symbol`, opt, `"quarterly"`, `daily`/`weekly`/`monthly`/`quarterly`/`semiannual`/`yearly`/`mixed`/`other`); `--date-col` (`string`, opt); `--id-col` (`string`, opt); `--time-col` (`string`, opt); `--cohort-col` (`string`, opt); `--delimiter` (`string`, opt, `","`; use `'tab'` for TSV). | Accepts handle; produces handle; plot supported. |
| [data.simulate](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_simulate.jl) | `frdc data simulate` | `--dgp` (`string`, opt, 36 DGP names; required unless `--list`); `--list` (`bool`, opt, `false`); `--n-obs` (`int`, opt, maps to `T`/`N`/`n_draws`; conflicts with `--n-units` on `N`-only DGPs); `--n-units` (`int`, opt, maps to `N`/`n_vars`); `--n-vars` (`int`, opt, handler `>= 1`, maps to `n_vars`/`k`/`r`/`q` or `var` resize; conflicts on fixed-dimension DGPs); `--burn` (`int`, opt); `--kind` (`symbol`, opt, subtype selector for multi-kind DGPs); `--dgp-params` (`json`, opt, DGP-specific kwargs; use leading global `--seed` for RNG). | Produces handle; plot supported. |
| [data.truth](https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/data_simulate.jl) | `frdc data truth` | `--truth` (`string`, opt, 8 oracle names; required unless `--list`); `--list` (`bool`, opt, `false`); `--spec` (`json`, opt, oracle inputs such as `A`, `B0`, `Sigma`, `eps`, `F`, `Lambda_Q`); `--horizon` (`int`, opt, handler `>= 1` for both `var_irf` and `var_fevd`, default `12` when omitted in flag and `--spec`); `--phi` (`array_float`, opt); `--theta` (`array_float`, opt); `--sigma` (`float`, opt, default `1.0` when omitted); `--freqs` (`array_float`, opt, angular freqs in `[0, pi]`); `--n-freqs` (`int`, opt, `64`, clamped to `>= 2`); `--design` (`path`, opt, design matrix `X` inline JSON/file/handle); `--beta` (`array_float`, opt); `--weights` (`array_float`, opt, length-5 Mariano-Murasawa weights). | No handle I/O; no plot. |

## Bundled example datasets (23 identifiers, 20 files)

Use `--dataset <name>` (bare, no colon) with `data.example`, and `:<name>` (leading colon) on `--data`/`--handle` in downstream operations.

| Compute Ref | Kind | Summary |
|---|---|---|
| `:bea_io` | `io` | US BEA 15-sector IO accounts (default 2022; supports `--year 2017` or `2022`) with BLS employment and EPA CO2. |
| `:bea_io_2017` | `io` | US BEA 15-sector IO accounts for 2017 with BLS employment and EPA CO2 satellites. |
| `:bea_io_2022` | `io` | US BEA 15-sector IO accounts for 2022 with BLS employment and EPA CO2 satellites. |
| `:ddcg` | `panel` | Acemoglu et al. (2019) Democracy-GDP panel (184 countries x 51 years). |
| `:denmark` | `timeseries` | Johansen & Juselius (1990) Danish money demand (55 obs x 5 vars). |
| `:frb_daily` | `timeseries` | Federal Reserve Board H.10 FX and H.15 Treasury yields (1,743 daily obs, 2019-2025). |
| `:fred_md` | `timeseries` | FRED-MD monthly macroeconomic database (114 vars x 804 months). |
| `:fred_qd` | `timeseries` | FRED-QD quarterly macroeconomic database (226 vars x 268 quarters). |
| `:gnp_hamilton` | `timeseries` | Hamilton (1989) US real GNP growth (135 quarterly obs). |
| `:grunfeld` | `panel` | Grunfeld (1958) investment panel (10 firms x 20 years). |
| `:head_start_rd` | `cross-section` | Ludwig & Miller (2007) Head Start RDD benchmark (639 counties x 10 vars). |
| `:mp_shocks` | `timeseries` | McKay & Wolf (2023) US monetary panel with policy shocks (240 obs x 8 vars). |
| `:mpdta` | `panel` | Callaway & Sant'Anna (2021) minimum-wage panel (500 counties x 5 years). |
| `:mroz` | `cross-section` | Mroz (1987) female labor-supply cross-section (753 obs x 22 vars). |
| `:nile` | `timeseries` | Annual flow of the river Nile at Aswan, 1871-1970 (100 obs). |
| `:nls_wages` | `panel` | BLS NLS Young Women wage panel (320 women x 6 waves, 10 vars, 1980-1988). |
| `:pwt` | `panel` | Penn World Table 10.01 OECD panel (38 countries x 74 years, 42 vars). |
| `:stackloss` | `cross-section` | Brownlee (1965) stack-loss plant data (21 obs x 4 vars). |
| `:us_counties` | `cross-section` | 2022 US county CBP/BEA/BLS spatial cross-section (238 counties x 9 vars). |
| `:us_nsa` | `timeseries` | US Census NSA monthly retail and housing (408 obs; supports `--frequency quarterly`). |
| `:us_nsa_q` | `timeseries` | US BEA NIPA Table 8.1.6 NSA quarterly real GDP (96 obs, 2002Q1-2025Q4). |
| `:wiod_mrio` | `io` | WIOD 2013 global 5-region x 6-sector MRIO (2009, CC-BY-4.0) with CO2 and employment. |
| `:wiot` | `io` | Miller & Blair (2009) two-sector IO table with employment and CO2 satellites. |

## Synthetic data generators (`data.simulate --dgp`, 36 DGPs)

Pass DGP-specific keys inside `--dgp-params '{...}'`. Positional matrix inputs `ce_point` (`pce_draws`) and `y_clean` (`dsge_observed`) are accepted inside `--dgp-params`; `tau` on `staggered_did` accepts a scalar numeric constant wrapped as `(g, e) -> tau`.

| DGP | Container | Upstream | Accepted `--dgp-params` kwargs |
|---|---|---|---|
| `ar2_peak` | `timeseries` | `dgp_ar2_peak` | `period`, `modulus`, `sigma`, `T`, `burn` |
| `ardl` | `timeseries` | `dgp_ardl` | `phi`, `beta0`, `beta1`, `rho_x`, `c`, `T`, `burn` |
| `arima` | `timeseries` | `dgp_arima` | `phi`, `theta`, `d`, `Phi`, `Theta`, `s`, `c`, `sigma`, `T`, `burn` |
| `cointreg` | `timeseries` | `dgp_cointreg` | `beta`, `T`, `endog_rho`, `sigma_u`, `spurious` |
| `cross_section` | `cross-section` | `dgp_cross_section` | `kind`, `beta`, `N`, `hetero`, `cluster_rho`, `G`, `endog_rho`, `pi1`, `overid_k`, `invalid_k`, `cutpoints`, `dispersion`, `censor`, `select_rho`, `iia_rho` |
| `dsge_observed` | `timeseries` | `dgp_dsge_observed` | `H`, `trends` (plus positional `y_clean`) |
| `dynamic_factors` | `timeseries` | `dgp_dynamic_factors` | `A`, `Lambda`, `r`, `p`, `N`, `T`, `Sigma_F`, `idio`, `idio_ar`, `idio_sd`, `signal_share`, `blocks`, `burn` |
| `garch_family` | `timeseries` | `dgp_garch_family` | `kind`, `omega`, `alpha`, `beta`, `gamma`, `delta`, `d`, `theta`, `mu`, `dist`, `nu`, `T`, `burn` |
| `gmm` | `cross-section` | `dgp_gmm` | `kind`, `beta`, `N`, `hetero`, `overid_k`, `invalid_k`, `pi1` |
| `hac` | `timeseries` | `dgp_hac` | `rho`, `T`, `k`, `x_first` |
| `heteroskedastic_var` | `timeseries` | `dgp_heteroskedastic_var` | `A`, `B0`, `kind`, `Lambda`, `T`, `burn`, `P`, `garch_a`, `garch_b`, `gamma`, `break_at` |
| `infinite_gdfm` | `timeseries` | `dgp_infinite_gdfm` | `T`, `N`, `q`, `a_coef`, `b_coef`, `n_permanent`, `signal_share`, `idio_ar`, `burn` |
| `lagged_pair` | `timeseries` | `dgp_lagged_pair` | `d`, `gain`, `T`, `burn` |
| `lp_iv` | `timeseries` | `dgp_lp_iv` | `T`, `pi1`, `theta` |
| `mgarch` | `timeseries` | `dgp_mgarch` | `kind`, `n_vars`, `T`, `R`, `a`, `b`, `C`, `A`, `B`, `burn` |
| `midas` | `timeseries` | `dgp_midas` | `m`, `K`, `T`, `theta`, `kind`, `beta`, `rho`, `sigma` |
| `mixed_frequency_panel` | `timeseries` | `dgp_mixed_frequency_panel` | `A`, `Lambda_M`, `Lambda_Q`, `r`, `nM`, `nQ`, `T`, `idio_ar`, `blocks`, `ragged`, `ragged_target`, `burn` |
| `nardl` | `timeseries` | `dgp_nardl` | `phi`, `beta_pos`, `beta_neg`, `rho_x`, `T`, `burn` |
| `nongaussian_var` | `timeseries` | `dgp_nongaussian_var` | `A`, `B0`, `dist`, `nu`, `T`, `burn` |
| `panel` | `panel` | `dgp_panel` | `N`, `T`, `beta`, `sigma_u`, `sigma_e`, `corr_alpha_x`, `rho_ar`, `common_shock`, `hetero`, `dynamic_rho`, `kind` |
| `panel_var` | `panel` | `dgp_panel_var` | `A1`, `N`, `T`, `mu_sd`, `Sigma`, `burn` |
| `pce_draws` | `cross-section` | `dgp_pce_draws` | `sd`, `corr`, `n_draws` (plus positional `ce_point`) |
| `pmg` | `panel` | `dgp_pmg` | `theta`, `N`, `T`, `homogeneous`, `burn` |
| `propensity` | `cross-section` | `dgp_propensity` | `beta_ps`, `tau`, `gamma_y`, `confounding`, `N` |
| `qfavar` | `timeseries` | `dgp_qfavar` | `T`, `N`, `r`, `p`, `n_key`, `nu`, `tail_amplification`, `burn` |
| `quantile_factors` | `timeseries` | `dgp_quantile_factors` | `T`, `N`, `location_factors`, `scale_factors`, `asym_factors`, `nu`, `idio_scale`, `loadings_scale`, `r` |
| `regime_switching` | `timeseries` | `dgp_regime_switching` | `kind`, `T`, `burn`, `mu`, `phi`, `sigma`, `P`, `phi_lo`, `phi_hi`, `c`, `d`, `gamma`, `c_lo`, `c_hi` |
| `ssvarma` | `timeseries` | `dgp_ssvarma` | `T`, `mu`, `Phi`, `Theta`, `C`, `dist`, `nu`, `skew`, `burn`, `tol` |
| `staggered_did` | `panel` | `dgp_staggered_did` | `cohorts`, `tau`, `never_treated_share`, `N`, `T`, `violate_pt`, `covariate_effect`, `cluster_rho` |
| `state_dependent_var` | `timeseries` | `dgp_state_dependent_var` | `A_exp`, `A_rec`, `B0`, `gamma`, `T`, `burn`, `H` |
| `state_space` | `timeseries` | `dgp_state_space` | `Z`, `H`, `T_mat`, `Q`, `d`, `c`, `a1`, `T` |
| `sv` | `timeseries` | `dgp_sv` | `mu`, `phi`, `sigma_eta`, `rho_lev`, `nu`, `T`, `burn` |
| `trend_cycle` | `timeseries` | `dgp_trend_cycle` | `trend`, `drift`, `period`, `rho`, `sigma_trend`, `sigma_cycle`, `sigma_noise`, `T` |
| `unit_root_pair` | `timeseries` | `dgp_unit_root_pair` | `kind`, `T`, `phi`, `break_at`, `deterministic`, `rho`, `N`, `csd` |
| `var` | `timeseries` | `dgp_var` | `A`, `B0`, `Sigma`, `c`, `T`, `burn` |
| `vecm` | `timeseries` | `dgp_vecm` | `alpha`, `beta`, `Gamma`, `mu`, `Sigma`, `T`, `burn` |

## Analytical truth oracles (`data.truth --truth`, 8 oracles)

`MacroEconometricModels` `v2.2.2` unifies `var_irf` and `var_fevd` on `H >= 1` (`H` rows total): `var_irf` emits 0-based horizons `0..H-1` (`true_var_irf(A, B0, H)`) and `var_fevd` emits 1-based horizons `1..H` (`true_var_fevd(A, B0, H)`). `mm_aggregate` defaults `weights` to `[1.0, 2.0, 3.0, 2.0, 1.0]`.

| Oracle | Upstream | Required / Optional Inputs & Output Columns |
|---|---|---|
| `var_irf` | `true_var_irf` | `A` (matrix or lag list), `B0` (matrix), `horizon` (`>= 1`, `--horizon` or `spec.H`/`spec.horizon`, default `12`); columns `horizon` (`0..H-1`), `variable`, `shock`, `value`. |
| `var_fevd` | `true_var_fevd` | `A` (matrix or lag list), `B0` (matrix), `horizon` (`>= 1`, default `12`); columns `horizon` (`1..H`), `variable`, `shock`, `share`. |
| `var_hd` | `true_var_hd` | `A` (matrix or lag list), `B0` (matrix), `eps`/`shocks` (`T x n` matrix), optional `c` vector; columns `period`, `variable`, `shock`, `contribution`. |
| `lyapunov_gamma0` | `true_lyapunov_gamma0` | `A` (`k x k` matrix), `Sigma` (`k x k` matrix); columns `row`, `x1..xk`. |
| `arma_spectrum` | `true_arma_spectrum` | `phi`, `theta`, `sigma` (default `1.0`), `freqs` or `n_freqs` (default `64` grid on `[0, pi]`); columns `freq`, `density`. |
| `logit_ame` | `true_logit_ame` | `X`/`design` (`N x k` matrix via `--design` or `--spec`), `beta` (`--beta` or `--spec`); columns `variable`, `ame`. |
| `probit_ame` | `true_probit_ame` | `X`/`design` (`N x k` matrix via `--design` or `--spec`), `beta` (`--beta` or `--spec`); columns `variable`, `ame`. |
| `mm_aggregate` | `true_mm_aggregate` | `F`/`factors` (`T x r`), `Lambda_Q`/`loadings` (`nQ x r`), optional length-5 `weights`; columns `period`, `q1..qnQ`. |

# Examples

```bash
# List all 23 bundled datasets and load multi-year BEA IO accounts (bare name)
frdc data example --list
frdc --save bea2017.jld2 data example --dataset bea_io --year 2017

# Load a panel CSV with cohort tagging and export a FRED-QD view to CSV
frdc --save panel.jld2 data load --path wages.csv --kind panel \
  --id-col id --time-col year --cohort-col first_treat --frequency yearly
frdc data export --handle :denmark --out denmark.csv

# Simulate a deterministic 2-variable VAR(1) and evaluate its population IRF
frdc --seed 42 --save sim_var.jld2 data simulate --dgp var --n-obs 250 --n-vars 2 --burn 100
frdc data truth --truth var_irf --horizon 8 \
  --spec '{"A":[[0.6,0.1],[0.0,0.4]],"B0":[[1.0,0.0],[0.3,1.0]]}'
frdc data truth --truth arma_spectrum --phi 0.7 --sigma 1.0 --n-freqs 32
```

# See also

* [Container Inspection, Validation, Filtering, and Feature Engineering](wrangling.md) - inspect, clean, subset, and expand loaded or simulated containers.
* [Stationarity Codes, Reversible Transforms, and Rolling Operators](transforms.md) - transform raw levels into stationary estimation inputs and invert forecasts.
* [Handles, Workspaces, Manifests, and Reproducibility](../infrastructure/handles-reproducibility.md) - `.jld2` single handles, `ws.jld2#key` bundles, and `FRDC_DATA_ROOT` confinement.
* [Vector Autoregression, Quantile VAR, and Conditional Forecasting](../multivariate/var.md) - estimate VARs on `:denmark`, `:mp_shocks`, or `data.simulate --dgp var` handles.
* [Classical Leontief and Ghosh Input-Output Analysis](../io/classical.md) - analyze `:bea_io`, `:wiot`, and `:wiod_mrio` `IOData` handles.

[^src-data]: Friedman-cli src/pillars/data.jl source
[^src-data-simulate]: Friedman-cli src/pillars/data_simulate.jl source
[^src-container-hints]: Friedman-cli src/io/container_hints.jl source
[^ref-presets-datasets]: Presets, Datasets & Structural Catalog reference
[^doc-quickref]: Friedman-cli Quick Reference
[^doc-footguns]: Friedman-cli Footguns and Recovery guide
[^src-error-policy]: Friedman-cli src/output/error_policy.jl source
[^src-parser]: Friedman-cli src/cli/parser.jl source
[^src-bounds]: Friedman-cli src/registry/bounds.jl source
[^src-envelope]: Friedman-cli src/output/envelope.jl source
[^cat-search]: Friedman-cli schema/search_catalog.toml catalog
