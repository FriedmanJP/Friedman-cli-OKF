---
type: Feature
title: "Tri-Backend Publication Tables, AEA/BibTeX Citations, and Headless 348-Type SVG/PNG/PDF/HTML Plotting"
description: "Polymorphic text, LaTeX, and HTML reporting with domain-adaptive CI defaults and 0-based IRF horizon parity, AEA/BibTeX citation emission, and headless 348-dispatch SVG, PNG, PDF, and HTML plotting with --describe and --batch modes."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/reporting.jl
tags: [infrastructure, reporting, plotting, latex, bibtex, svg, png, pdf, html, describe, batch]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:35:31Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:46:20Z", method: "machine-confirmed" }
sources:
  - id: src-reporting
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/reporting.jl
    title: "Friedman-cli reporting pillar handlers"
  - id: src-plotting
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/plotting.jl
    title: "Friedman-cli plotting pillar handler"
  - id: src-plot-adapter
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/plotting/plot_adapter.jl
    title: "Friedman-cli AST-synthesized plot adapter"
  - id: src-plot-transforms
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/plotting/plot_transforms.jl
    title: "Friedman-cli pre-render plot transforms and relabeling"
  - id: src-render
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/render.jl
    title: "Friedman-cli tri-backend and columnar text renderer"
  - id: src-confint
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/confint_views.jl
    title: "Friedman-cli confidence-interval view conventions"
  - id: src-model-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/model_views.jl
    title: "Friedman-cli multi-view enriched model table builders"
  - id: src-did-views
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/did_views.jl
    title: "Friedman-cli DID, LP-DiD, and EventStudyLP view builders"
  - id: src-report-norm
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/output/report_normalize.jl
    title: "Friedman-cli 0-based IRF report normalizer"
  - id: docs-contract
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/agent-contract.md
    title: "Friedman-cli Agent Contract"
  - id: docs-arch
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/internals/architecture.md
    title: "Friedman-cli Runtime Architecture"
---

This concept spans the `reporting` pillar (`0x0200`: `report`, `report.refs`) and the `plotting` pillar (`0x0400`: `plot`), providing tri-backend formatted output, bibliographic citations, and headless graphics without a display server.[^src-reporting][^src-plotting][^docs-contract]

# Reporting and citations (`reporting` pillar, 2 ops)

| Operation | CLI Command | `upstream_fn` | Key Flags, Choices, Defaults & Bounds |
|---|---|---|---|
| `report` | `frdc report` | `report` | `--handle*` (`handle`), `--backend` (`symbol{text,latex,html}`; defaults to global `--format` when `text\|latex\|html`, else `text`), `--conf-level` (`float`, in `(0, 1)`), `--repro` (`bool`), `--max-rows` (`int`). Passing leading `--out-format text` mirrors verbatim body output into `reports["text"]` across `text\|latex\|html`. Note `--max-rows` shadows the global flag. |
| `report.refs` | `frdc report refs` | `refs` | `--handle` (`handle`) **xor** `--key` (`string`, e.g., `johansen`), `--format` (`symbol{text,bibtex,latex,html} = 'text'`). Supplying neither raises `usage/missing-required`, both raises `usage/conflicting-options`, unknown key/handle raises `data/unknown-ref` (exit `3`). When `--format bibtex` or leading `--out-format text`, `reports["text"]` mirrors the verbatim body across `text\|latex\|html\|bibtex`. Put global `--format`/`--out-format` before `report refs`. |

## Domain-adaptive CI defaults, text rendering, and 0-based IRF parity

- **`95%` default** (`22` frequentist regression/VAR/LP coefficient-table ops; `--conf-level` overrides).[^docs-contract][^src-confint]
- **`68%` default** (`10` macro/spectral/threshold/Bai-Perron/Bayesian ops: `spectral.{acf,ccf,density,pacf,periodogram}`, `estimate.timeseries.{setar,threshold}`, `identify.robust-bayes`, `structural.posterior-summary`, `test.bai-perron`).[^docs-contract]
- **`90%` default** (`9` causal/micro ops: `estimate.regression.{did,did-event-study,did-lp,rdd}`, `math.wild-cluster`, `regression.{honest-did,irr,marginal-effects,odds-ratio}`).[^docs-contract]
- **Delegated** (`9` ops defer to `MacroEconometricModels.jl` / `confint_views.jl`: `fevd`, `forecast.{conditional,run}`, `hd`, `irf`, `plot`, `report`, `test.cor`, `data.pool-mi`).[^docs-contract]
- **`_report_supports_conf_level` 68% CI parity & multi-table views (`#449`, `#450`)**: `src/output/confint_views.jl` caches whether `MEM.report(IO, T)` accepts `:conf_level` or varargs (`...`), ensuring `>= 28` report-bearing MEM types lacking `conf_level` (such as `MSModel`) are never forced to `0.95` and preserve native `68%` JSON↔`report()` parity (and warning via `@warn` when an explicit `--conf-level` is unsupported). `src/output/model_views.jl` builds rich multi-table views (`MSModel` 6 views, `STARModel`, `ThresholdModel`, `StateSpaceModel`, `GMMModel`/`SMMModel`, `RDDResult`, `VECMModel`, `JohansenResult`, `BaiPerronResult`, `HonestDiDResult`, `FactorModel`/`DynamicFactorModel`/`FAVARModel`, `AbstractVolatilityModel`/`AbstractMGARCHModel`, `ARDLBoundsTest`, IRF `band_type`/`conf_level`, and `_enrich_omitted_and_se_guard` for `RegModel`/`PanelRegModel`/`ARDLModel`); `src/output/did_views.jl` builds `DIDResult` (`result`/`overall`/`group_time_att` plus optional CS `simple`/`group`/`calendar` aggregates, `band_type`, and `crit_value`), `LPDiDResult`, and `EventStudyLP`.[^src-confint][^src-model-views][^src-did-views]
- **Columnar `NamedTuple` text tables, NDJSON `_nonfinite`, & `DIDResult` dedup (`#452`)**: `src/output/render.jl` renders columnar `NamedTuple`/dict results directly as row-oriented aligned tables (plus LaTeX/HTML tabular backends) without `Bool[1]` array prints or `>6`-row `…` truncation, collapsing single-row multi-column objects into `Field`/`Value` pairs; in NDJSON mode (`_render_ndjson`), non-finite floats serialize as RFC 8259 `null` with a per-row `"_nonfinite"` map.[^src-render] `src/output/report_normalize.jl` normalizes IRF horizons to **0-based `0..H-1`** (`H` rows) on `VAR/SVAR/BVAR/MF-VAR/FAVAR/VECM/PVAR/data.truth` vs **`0..H`** (`H + 1` rows) on `LP`, and deduplicates identical `Dependent variable` and `Outcome` header entries on `DIDResult` text reports.[^docs-contract][^src-report-norm]

# Headless plotting (`plotting` pillar, 1 op)

`plot` (`frdc plot`, `upstream_fn = plot_result`, `supports_plot = true`) renders `.svg`, `.png`, `.pdf`, or interactive `.html`/`.htm` files headlessly via `plot_result`/`save_plot` and returns `ArtifactPayload(kind="plot")` with `dimensions_px` and panel metadata.[^src-plotting][^docs-contract] `src/plotting/plot_adapter.jl` uses SSOT AST synthesis across all **348** `MacroEconometricModels.plot_result` dispatches (+39 in `MEM v2.2.2`, including explicit view overrides in `src/plotting/plot_transforms.jl` for `NowcastDFM`: `overview|heatmap|contributions`, and `NowcastBVAR`/`NowcastBridge`: `overview|heatmap`).[^docs-arch][^src-plot-adapter][^src-plot-transforms]

Pre-render transforms in `src/plotting/plot_transforms.jl` (`_strip_unestimated_did_horizons`) also strip unestimated `DIDResult` horizons (marked in `did.omitted` from `MEM v2.2.3`, non-finite `NaN` `att`/`se`, or legacy zero-padded `iszero(se) && iszero(att)`, preserving the omitted universal reference period when `base_period != :varying`), append CI% annotations to default plot titles when omitted (renaming `DIDResult` panel `"Event Study"` to `"ATT by Event Time"`), and support `--var-labels` rename maps (`{"LRM":"Log Real Money"}`) or ordered arrays across `ImpulseResponse`, `BayesianImpulseResponse`, `LPImpulseResponse`, `FEVD`, `BayesianFEVD`, `HistoricalDecomposition`, and `BayesianHistoricalDecomposition` (plus `state_i` map entries on `KalmanSmootherResult`).[^src-plot-transforms]

| Flag | Type / Default / Bounds | Upstream Kwarg / Notes |
|---|---|---|
| `--handle*` | `handle` *(required)* | Any plottable handle (`spec/not-plottable`, exit `4` otherwise) |
| `--out` | `path` | Destination `.svg`, `.png`, `.pdf`, `.html`, or `.htm` (required unless `--describe` or `--batch`) |
| `--theme` | `symbol{default,dark} = 'default'` | Visual color theme |
| `--var`, `--shock` | `string` | Single response series or shock filter (`var`, `shock`) |
| `--x-var`, `--y-var` | `string` | Horizontal/vertical axis variable name or 1-based index (`x`, `y`, e.g., binscatter) |
| `--vars`, `--var-labels` | `array_string` / `json` | Variable subset (`vars`) or explicit labels (`var_labels`: ordered CSV/JSON array or JSON rename map `{"LRM":"Log Real Money"}` on supported types; check `--describe`) |
| `--view`, `--kind`, `--group` | `string` | Named plot view (`--view` shadows global), multi-kind subtype, or panel entity name/1-based ID |
| `--dates` | `array_string` | Calendar date labels for x-axis (`dates`) |
| `--max-rows`, `--max-vars`, `--ncols` | `int` (`min = 1`; `ncols min = 0`) | Display caps (`--max-rows` shadows global) and subplot columns |
| `--conf-level`, `--alpha` | `float` | Confidence/credible band level or test significance level in `(0, 1)`; mutually exclusive (`usage/conflicting-options` if both are set) |
| `--width`, `--height`, `--dpi` | `int` | Raster/vector canvas dimensions and DPI |
| `--title` | `string` | Custom figure title |
| `--describe` | `bool = false` | Reports `supported_kwargs`, `supported_flags`, and AST-extracted `views` without writing any file |
| `--batch` | `json` | JSON array of per-plot spec dicts accepting `out`, `x_var`/`x`, `y_var`/`y`, `alpha`, dict/list `var_labels`, and string or integer `var`/`shock`/`group` selectors |

`frdc plot` also mirrors into `--save-plot` and `--plot-theme` on any handle-producing op.[^docs-contract]

# Examples

```bash
# Tri-backend report and BibTeX citation (leading --out-format avoids --format shadow)
frdc report --handle ws.jld2#var2 --backend latex --repro
frdc --out-format text report refs --key johansen --format bibtex

# Inspect supported kwargs/views before plotting, then export batch figures
frdc plot --handle ws.jld2#irf --describe
frdc plot --handle ws.jld2#irf --batch '[{"out":"irf_1.svg","shock":1},{"out":"irf_2.svg","shock":2,"theme":"dark"}]'
```

# See also

* [CLI Invocation Grammar, Shadowing Aliases, Envelope v2 Contract, and RFC 6902 Self-Healing](cli-grammar-envelope.md) - Global `--format`, `--max-rows`, `--view`, and `--save-plot` shadowing rules.
* [Pure JLD2 v2 Single and Bundle Handles, SHA-256 ReproManifests, and Replication Script Export](handles-reproducibility.md) - `PlotOutput` is non-serializable; export figures via `plot --out`.

[^src-reporting]: Friedman-cli reporting pillar handlers
[^src-plotting]: Friedman-cli plotting pillar handler
[^src-plot-adapter]: Friedman-cli AST-synthesized plot adapter
[^src-plot-transforms]: Friedman-cli pre-render plot transforms and relabeling
[^src-render]: Friedman-cli tri-backend and columnar text renderer
[^src-confint]: Friedman-cli confidence-interval view conventions
[^src-model-views]: Friedman-cli multi-view enriched model table builders
[^src-did-views]: Friedman-cli DID, LP-DiD, and EventStudyLP view builders
[^src-report-norm]: Friedman-cli 0-based IRF report normalizer
[^docs-contract]: Friedman-cli Agent Contract
[^docs-arch]: Friedman-cli Runtime Architecture
