---
type: Feature
title: "Tri-Backend Publication Tables, AEA/BibTeX Citations, and Headless 309-Type SVG/PNG/PDF/HTML Plotting"
description: "Polymorphic text, LaTeX, and HTML reporting with domain-adaptive CI defaults and 0-based IRF horizon parity, AEA/BibTeX citation emission, and headless 309-dispatch SVG, PNG, PDF, and HTML plotting with --describe and --batch modes."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/reporting.jl
tags: [infrastructure, reporting, plotting, latex, bibtex, svg, png, pdf, html, describe, batch]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
sources:
  - id: src-reporting
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/reporting.jl
    title: "Friedman-cli reporting pillar handlers"
  - id: src-plotting
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/pillars/plotting.jl
    title: "Friedman-cli plotting pillar handler"
  - id: src-plot-adapter
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/plotting/plot_adapter.jl
    title: "Friedman-cli AST-synthesized plot adapter"
  - id: src-confint
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/output/confint_views.jl
    title: "Friedman-cli confidence-interval view conventions"
  - id: src-report-norm
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/src/output/report_normalize.jl
    title: "Friedman-cli 0-based IRF report normalizer"
  - id: docs-contract
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/docs/src/agent-contract.md
    title: "Friedman-cli Agent Contract"
  - id: docs-arch
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/b9d484bf/docs/src/internals/architecture.md
    title: "Friedman-cli Runtime Architecture"
---

This concept spans the `reporting` pillar (`0x0200`: `report`, `report.refs`) and the `plotting` pillar (`0x0400`: `plot`), providing tri-backend formatted output, bibliographic citations, and headless graphics without a display server.[^src-reporting][^src-plotting][^docs-contract]

# Reporting and citations (`reporting` pillar, 2 ops)

| Operation | CLI Command | `upstream_fn` | Key Flags, Choices, Defaults & Bounds |
|---|---|---|---|
| `report` | `frdc report` | `report` | `--handle*` (`handle`), `--backend` (`symbol{text,latex,html}`; defaults to global `--format` when `text\|latex\|html`, else `text`), `--conf-level` (`float`, in `(0, 1)`), `--repro` (`bool`), `--max-rows` (`int`). Note `--max-rows` shadows the global flag. |
| `report.refs` | `frdc report refs` | `refs` | `--handle` (`handle`) **xor** `--key` (`string`, e.g., `johansen`), `--format` (`symbol{text,bibtex,latex,html} = 'text'`). Supplying neither raises `usage/missing-required`, both raises `usage/conflicting-options`, unknown key/handle raises `data/unknown-ref` (exit `3`). When `--format bibtex`, `reports["text"]` mirrors the BibTeX payload. Put global `--format`/`--out-format` before `report refs`. |

## Domain-adaptive CI defaults and 0-based IRF parity

- **`95%` default** (`22` frequentist regression/VAR/LP coefficient-table ops; `--conf-level` overrides).[^docs-contract][^src-confint]
- **`68%` default** (`10` macro/spectral/threshold/Bai-Perron/Bayesian ops: `spectral.{acf,ccf,density,pacf,periodogram}`, `estimate.timeseries.{setar,threshold}`, `identify.robust-bayes`, `structural.posterior-summary`, `test.bai-perron`).[^docs-contract]
- **`90%` default** (`9` causal/micro ops: `estimate.regression.{did,did-event-study,did-lp,rdd}`, `math.wild-cluster`, `regression.{honest-did,irr,marginal-effects,odds-ratio}`).[^docs-contract]
- **Delegated** (`9` ops defer to `MacroEconometricModels.jl` / `confint_views.jl`: `fevd`, `forecast.{conditional,run}`, `hd`, `irf`, `plot`, `report`, `test.cor`, `data.pool-mi`).[^docs-contract]
- **0-based IRF horizon normalization**: `src/output/report_normalize.jl` normalizes VAR/LP IRF text reports to 0-based `h=0..H-1`, matching JSON `horizon` columns exactly.[^docs-contract][^src-report-norm]

# Headless plotting (`plotting` pillar, 1 op)

`plot` (`frdc plot`, `upstream_fn = plot_result`, `supports_plot = true`) renders `.svg`, `.png`, `.pdf`, or interactive `.html`/`.htm` files headlessly via `plot_result`/`save_plot` and returns `ArtifactPayload(kind="plot")` with `dimensions_px` and panel metadata.[^src-plotting][^docs-contract] `src/plotting/plot_adapter.jl` uses SSOT AST synthesis across all **309** `MacroEconometricModels.plot_result` dispatches (**101** view-accepting, including delegating methods such as `BVARPosterior`, `BayesianDSGE`, and `ConstrainedOPPResult`).[^docs-arch][^src-plot-adapter]

| Flag | Type / Default / Bounds | Upstream Kwarg / Notes |
|---|---|---|
| `--handle*` | `handle` *(required)* | Any plottable handle (`spec/not-plottable`, exit `4` otherwise) |
| `--out` | `path` | Destination `.svg`, `.png`, `.pdf`, `.html`, or `.htm` (required unless `--describe` or `--batch`) |
| `--theme` | `symbol{default,dark} = 'default'` | Visual color theme |
| `--var`, `--shock` | `string` | Single response series or shock filter (`var`, `shock`) |
| `--x-var`, `--y-var` | `string` | Horizontal/vertical axis variable name or 1-based index (`x`, `y`, e.g., binscatter) |
| `--vars`, `--var-labels` | `array_string` | Variable subset (`vars`) or explicit labels (`var_labels`; check `--describe`—supported on e.g. `KalmanSmootherResult`, not `ImpulseResponse`) |
| `--view`, `--kind`, `--group` | `string` | Named plot view (`--view` shadows global), multi-kind subtype, or panel entity name/1-based ID |
| `--dates` | `array_string` | Calendar date labels for x-axis (`dates`) |
| `--max-rows`, `--max-vars`, `--ncols` | `int` (`min = 1`; `ncols min = 0`) | Display caps (`--max-rows` shadows global) and subplot columns |
| `--conf-level` | `float` | Confidence/credible band level override in `(0, 1)` |
| `--width`, `--height`, `--dpi` | `int` | Raster/vector canvas dimensions and DPI |
| `--title` | `string` | Custom figure title |
| `--describe` | `bool = false` | Reports `supported_kwargs`, `supported_flags`, and AST-extracted `views` without writing any file |
| `--batch` | `json` | JSON array of per-plot spec dicts accepting `out`, `x_var`/`x`, `y_var`/`y`, and string or integer `var`/`shock`/`group` selectors |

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
[^src-confint]: Friedman-cli confidence-interval view conventions
[^src-report-norm]: Friedman-cli 0-based IRF report normalizer
[^docs-contract]: Friedman-cli Agent Contract
[^docs-arch]: Friedman-cli Runtime Architecture
