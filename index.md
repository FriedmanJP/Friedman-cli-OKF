---
okf_version: "0.3"
title: Friedman-cli
description: "Operation, CLI flag, Envelope v2, MCP server, and DAG orchestration knowledge bundle for Friedman-cli (frdc) v2.1.0; use it to discover and invoke empirical and structural macroeconometric workflows."
license: Apache-2.0
---

# Package overview

* [Friedman-cli (frdc)](overview.md) - Agent-first econometric and structural-macro CLI/MCP runtime (frdc v2.1.0) over MacroEconometricModels.jl v2.2.0 with 461 operations, pure JLD2 v2 handles, SQLite+FTS5 discovery, FRDIPC v3 Overwatch pooling, and DAG orchestration.

# Domains

* [Data Architecture](data/index.md) - Built-in and file-based dataset I/O, synthetic DGPs and analytic truths, wrangling and feature engineering, FRED tcodes and reversible transforms, mixed-frequency alignment, panel operators, outlier cleaning, and Rubin multiple imputation.
* [Univariate Time Series](timeseries/index.md) - ARMA/ARIMA/SARIMA/ARFIMA estimation, ARDL/NARDL and MIDAS/cointegrating regressions, trend-cycle and X-13ARIMA-SEATS filters, spectral analysis, state-space smoothing, ARCH/GARCH/SV volatility, MGARCH, and regime-switching models.
* [Multivariate Time Series](multivariate/index.md) - VAR/QVAR, BVAR/TVP-VAR/MF-VAR, Panel VAR and SVARMA, VECM/SVEC, economic and statistical SVAR identification, Local Projections, factor models and FAVAR, mixed-frequency nowcasting, IRF/FEVD/HD, forecasting, and Growth-at-Risk.
* [Regression Econometrics](regression/index.md) - OLS/WLS and penalized regressions, IV/GMM/SMM/SUR/3SLS systems, quantile/robust/LDV/selection models, discrete choice and count models, panel estimators, staggered DiD/RDD causal inference, nonparametrics, and collinearity or influence diagnostics.
* [Hypothesis Testing](teststat/index.md) - Classical and break-robust unit-root and bubble tests, cointegration and VECM restrictions, structural-break dating, first- and second-generation panel tests, residual diagnostics, IV/specification/pre-trend tests, and forecast or SVAR hypothesis tests.
* [Structural Macroeconomics](structural/index.md) - Benchmark DSGE/HANK presets and zero-eval `@model`/`@block`/`@agent` DSL compilation, perturbation/global/OccBin/SSJ/HJB-KFE/OLG/RI solvers, Bayesian and moment estimation, heterogeneous-agent and sovereign-default diagnostics, and sequence-space policy counterfactuals.
* [Input-Output Economics](io/index.md) - Classical Leontief and Ghosh models, price duals, multipliers, linkages, SDA, RAS/GRAS balancing, environmental footprints, GVC export decomposition, and Baqaee-Farhi nonlinear production networks.
* [Runtime Infrastructure](infrastructure/index.md) - Long-only CLI grammar and Envelope v2 RFC 6902 self-healing, `FRDCACHE v3` and SQLite+FTS5 discovery, C99 Overwatch 3-lane worker pooling and async jobs, parallel DAG v2 and homotopy sweeps, zero-Julia MCP proxy, pure JLD2 v2 handles and manifests, math kernels, and tri-backend reporting or 309-type plotting.
