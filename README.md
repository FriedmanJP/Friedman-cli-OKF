# Friedman-cli-OKF

An [Open Knowledge Format (OKF v0.3)](https://github.com/open-knowledge-format/open-knowledge-format)
knowledge bundle documenting every operation, CLI flag, Envelope v2 contract,
MCP server topology, DAG orchestration schema, and runtime subsystem of
[Friedman-cli](https://github.com/FriedmanJP/Friedman-cli) (`frdc` `v2.1.1`,
commit `62618d9d`, pinning
[MacroEconometricModels.jl](https://github.com/FriedmanJP/MacroEconometricModels.jl)
`v2.2.2` at commit `5581f91e`).

## Status

Incrementally synced for **OKF v0.3** and **Friedman-cli v2.1.1** using the
official Google `okf-generate` skill:

- **55 concepts** (`1` `type: Package` overview + `54` `type: Feature` concepts)
  across **8 domain directories** covering all **461 operations** of
  `Friedman-cli v2.1.1` (`443` domain + `18` control across 12 `--pillars`
  bits), plus CLI grammar, Envelope v2, SQLite+FTS5 discovery, optional Tier-3
  OKF concept search, Overwatch, DAG v2, and MCP proxy architecture.
- **Provenance & trust**: Every concept pins `resource` and `sources` to
  upstream `62618d9d` (`v2.1.1`), attributes claims via `[^source-id]`
  footnotes, and is tracked under the OKF v0.3 `machine-confirmed` trust tier
  (`antigravity/gemini-helium-xhigh`).

Browse the rendered bundle at
<https://api.friedman.jp/Friedman-cli-OKF/> — a self-contained OKF v0.3 viewer
(concept graph, domain/type filters, search, provenance & trust badges, and
detail panels) built with the vendored `reference_agent` visualizer from
[open-knowledge-format](https://github.com/open-knowledge-format/open-knowledge-format)
(see [site/vendor/ATTRIBUTION.md](site/vendor/ATTRIBUTION.md)).

## Layout

This repository is itself the OKF v0.3 bundle (bundle at repo root):

```text
index.md                  # bundle root index (okf_version: "0.3", title, description, license)
log.md                    # bundle update history (frontmatter-free per OKF v0.3 §9)
overview.md               # type: Package — v2.1.1 overview, 12-pillar map, platform install
data/                     # io, wrangling, transforms, frequency, panel-ops, outliers, missing
timeseries/               # arima, ardl-midas, filters, spectral, statespace, volatility, mgarch-nonlinear
multivariate/             # var, bvar, pvar-svarma, vecm, svar-economic, svar-statistical, local-projections, factors, nowcast, innovation-forecast
regression/               # linear-penalized, iv-gmm-systems, censored-robust, discrete-count, panel, causal-did-rdd, nonparametric-diagnostics
teststat/                 # unit-root, cointegration, structural-breaks, panel-tests, diagnostics, specification-iv, forecast-svar-tests
structural/               # models-dsl, solvers, estimation-diagnostics, ha-sovereign-finance, policy-counterfactuals
io/                       # classical, mrio-environmental, production-networks
infrastructure/           # cli-grammar-envelope, discovery-sqlite-skills, overwatch-daemon-jobs, dag-sweeps, mcp-server, handles-reproducibility, math-kernels, reporting-plotting
scripts/validate_okf.py   # OKF v0.3 strict conformance checker (runs in CI)
site/                     # static OKF v0.3 viewer builder + vendored reference_agent viewer
```

## Attaching to standalone `frdc` (Zero Julia)

Each GitHub Release of `Friedman-cli-OKF` publishes a deterministic, cross-platform
`frdc_search.sqlite` catalog (`ops=461`, `concepts=52`, `okf_concepts=54`, plus
`SHA256SUMS.txt`) matching the corresponding `frdc` release. Any AI agent or user
running standalone `frdc` (`v2.1.1`) on Linux, macOS, or Windows Microsoft Store
MSIX can attach the OKF v0.3 concept cards with zero Julia and zero rebuild:

```bash
# Option A — Environment override (works everywhere, including read-only Windows Store MSIX)
curl -fsSLO https://github.com/FriedmanJP/Friedman-cli-OKF/releases/download/v2.1.1/frdc_search.sqlite
curl -fsSLO https://github.com/FriedmanJP/Friedman-cli-OKF/releases/download/v2.1.1/SHA256SUMS.txt
shasum -a 256 -c SHA256SUMS.txt
export FRDC_SEARCH_DB="$PWD/frdc_search.sqlite"

# Option B — Drop-in replacement for standalone Linux/macOS installs (~/.frdc)
cp frdc_search.sqlite ~/.frdc/share/frdc/frdc_search.sqlite

# Query Tier-3 OKF concepts from C99 CLI or MCP (zero Julia boot)
frdc schema --search "leontief ghosh" --okf
frdc schema --concept io/classical
# MCP URI: frdc://okf/io/classical
```

## Validate and build locally

```bash
python3 scripts/validate_okf.py --strict
python3 site/build.py
```

## Sources of truth

- OKF v0.3 specification: <https://github.com/open-knowledge-format/open-knowledge-format/blob/dfef2d15/SPEC.md>
- Upstream CLI: <https://github.com/FriedmanJP/Friedman-cli/tree/62618d9d> (`v2.1.1`)
- Underlying package: <https://github.com/FriedmanJP/MacroEconometricModels.jl/tree/5581f91e> (`v2.2.2`)

## License

Apache License, Version 2.0 — see [LICENSE](LICENSE).
Copyright 2026 Wookyung Chung.
