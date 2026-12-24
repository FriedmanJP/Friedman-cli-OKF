# Bundle history

## 2026-12-23

* **Rebuild (OKF v0.3 & upstream v2.1.0)**: Rebuilt the entire knowledge bundle from scratch against the official [Open Knowledge Format v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/dfef2d15/SPEC.md) specification (`okf-generate` skill) and upstream `Friedman-cli` (`frdc`) `v2.1.0` (commit `b9d484bf`, pinning `MacroEconometricModels.jl` `v2.2.0` commit `5b436053`).
* **Structure**: Replaced the legacy 12-directory v0.2 draft layout with an 8-domain, 55-concept hierarchy (`overview.md` plus 54 `type: Feature` concepts across `data/`, `timeseries/`, `multivariate/`, `regression/`, `teststat/`, `structural/`, `io/`, and `infrastructure/`) covering all 461 operations across the 12-bit `--pillars` registry (`443` domain + `18` control ops) plus CLI grammar, Envelope v2, MCP proxy, and Overwatch runtime docs.
* **OKF v0.3 conformance**: Upgraded root `index.md` metadata (`okf_version: "0.3"`, `title`, `description`, `license: Apache-2.0`), removed frontmatter from `log.md` and subdirectory `index.md` files, adopted OKF v0.3 lifecycle defaults (`status` omitted for `stable`), and enforced 1-to-1 `sources[].id` / `[^source-id]` provenance footnotes.
* **3-tier swarm verification**: Executed a two-swarm workflow—Campaign 1 rebuilt all 55 concepts (`generated` by `antigravity/gemini-helium-xhigh`, no `verified`), and an independent Campaign 2 verification swarm (`Gemini Helium (XHigh)` auditors -> `Gemini Neon (XHigh)` live CLI/validator verifiers -> `Gemini Carbon (High)` principal auditor) audited every handler rule, flag, default, bound, URL, footnote, and example against live `Friedman-cli` (`b9d484bf`) and `MacroEconometricModels.jl` (`5b436053`) sources, stamping `verified` (`antigravity/gemini-helium-xhigh`, OKF v0.3 `machine-confirmed` trust tier) across all 55 concepts covering 461 operations.
* **Tooling & viewer**: Aligned `site/build.py` and `site/vendor/ATTRIBUTION.md` with the OKF v0.3 static viewer layout (`ROOT_FILES` including `log.md` and `LICENSE`, `FriedmanJP/Friedman-cli-OKF` local patch markers).

## 2026-09-28

* Initial bundle (draft): Feature concepts covering all 477 CLI leaves across 12 domains, pinned to upstream Friedman-cli `66bb97e5`.
* Vendored the OKF reference-agent viewer (upstream `ad30107`) with local patches; added `scripts/validate_okf.py` and the `okf-validate` / `site` CI workflows.
