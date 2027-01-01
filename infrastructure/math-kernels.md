---
type: Feature
title: "HAC/Driscoll-Kraay/Conley/Wild-Cluster Covariance Kernels and Safe Matrix Utilities"
description: "Two-sided and one-sided long-run variance and covariance kernels, Newey-West/White/Driscoll-Kraay/VARHAC robust covariance, Conley spatial-HAC SEs, wild cluster bootstrap, MIDAS lag weights, GARCH news impact curves, robust pseudoinverse, and jittered Cholesky."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/math.jl
tags: [infrastructure, math, hac, lrv, conley, wild-cluster, midas, news-impact, matrix]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:05:00Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
sources:
  - id: src-math
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/math.jl
    title: "Friedman-cli math pillar handlers and registrations"
  - id: docs-contract
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/agent-contract.md
    title: "Friedman-cli Agent Contract"
  - id: src-container-hints
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/io/container_hints.jl
    title: "Friedman-cli 2D JSON matrix parser and container hints"
---

The `math` pillar (`0x0002`) exposes all 9 standalone econometric covariance, bootstrap, weight-curve, and numerically safeguarded linear-algebra kernels from `src/pillars/math.jl`.[^src-math] All nine operations accept handles or matrix/vector inputs (CSV, JLD2 handles, or 2D rectangular numeric JSON matrices such as `[[2.0,0.5],[0.5,1.0]]` parsed via `src/io/container_hints.jl`; ragged or empty JSON matrices fail with `data/invalid-matrix`, exit `3`), and matrix results return labeled square tables via `_math_matrix_table`.[^src-math][^src-container-hints]

# Operations (`math` pillar, 9 ops)

| Operation | CLI Command | `upstream_fn` | Key Flags, Choices, Defaults & Bounds |
|---|---|---|---|
| `math.lrvar` | `frdc math lrvar` | `lrvar` | `--data*` (`path`), `--col` (`string`), `--cols` (`array_string`), `--kernel` (`bartlett\|parzen\|qs\|quadratic_spectral\|tukey_hanning`, `'bartlett'`), `--bandwidth` (`string = 'andrews'`; `'andrews'`, `'nw94'`, or non-negative number), `--prewhiten` (`bool = false`), `--demean` (`bool = true`). Ref keys: `andrews1991`, `newey_west1994`, `andrews_monahan1992`, `den_haan_levin1997`. |
| `math.lrcov` | `frdc math lrcov` | `lrcov` | `--data*` (`path`), `--cols` (`array_string`), `--kernel` (same 5 kernels, `'bartlett'`), `--bandwidth` (`'andrews'`), `--prewhiten` (`bool = false`), `--demean` (`bool = true`), `--oneside` (`bool = false`; dispatches to `MEM.lrcov_oneside` when `true`, `MEM.lrcov` when `false`). |
| `math.vcov` | `frdc math vcov` | `robust_vcov` | `--method` (`newey_west\|white\|driscoll_kraay\|varhac`, `'newey_west'`), `--handle` (`handle`), `--design` (`path`), `--residuals` (`path`), `--bandwidth` (`int = 0`, `0` = automatic Andrews), `--kernel` (same 5 kernels, `'bartlett'`), `--prewhiten` (`bool = false`), `--variant` (`hc0\|hc1\|hc2\|hc3`, `'hc1'`), `--ic` (`aic\|bic`, `'aic'`), `--max-lag` (`int`, omit for auto), `--demean` (`bool`, default `nothing`: resolves to `true` on `varhac`, `false` on `driscoll_kraay`). Dispatches `MEM.varhac` for `varhac` (accepts `--design`+`--residuals`, `--residuals` alone, `--design` alone, or `--handle` including data containers), directly to `MEM.driscoll_kraay(X, u; bandwidth, kernel, demean)` for `driscoll_kraay`, else `MEM.robust_vcov` for `newey_west`/`white` (requires `--handle` or both `--design` and `--residuals`). |
| `math.conley-se` | `frdc math conley-se` | `conley_se` | `--handle*` (`handle`, must be `RegModel`), `--coords*` (`path`), `--cutoff*` (`float`), `--kernel` (`bartlett\|uniform`, `'bartlett'`), `--metric` (`euclidean\|haversine`, `'euclidean'`), `--time` (`path`), `--time-cutoff` (`int = 0`), `--time-kernel` (`bartlett\|uniform`, `'bartlett'`), `--psd` (`bool = true`). Emits two tables (`std_errors` and `vcov`). |
| `math.wild-cluster` | `frdc math wild-cluster` | `wild_cluster_bootstrap` | `--handle*` (`handle`, `RegModel` or `PanelRegModel`), `--coefficient*` (`string`), `--null-value` (`float = 0`), `--clusters` (`path` or 1D JSON array; required for `RegModel`, optional for `PanelRegModel`), `--n-boot` (`int = 999`), `--weights` (`rademacher\|webb`, `'rademacher'`), `--imposenull` (`bool = true`), `--ci` (`bool = true`), `--conf-level` (`float = 0.9`), `--ci-gridpoints` (`int = 25`), `--enumerate` (`bool`). **Produces handle and supports `plot`.** |
| `math.midas-weights` | `frdc math midas-weights` | `midas_weights` | `--handle` (`handle`, optional fitted `MIDASModel`), `--theta` (`array_float`; required without `--handle` except `umidas`, which defaults to `[1.0]`), `--n-lags` (`int`; required `>= 1` without `--handle`), `--kind` (`expalmon\|beta2\|beta3\|almon\|umidas`, `'expalmon'`). |
| `math.news-impact` | `frdc math news-impact` | `news_impact_curve` | `--handle*` (`handle`, `ARCHModel` or GARCH-family model: `ARCH`/`GARCH`/`EGARCH`/`GJR`/`IGARCH`/`APARCH`/`CGARCH`/`FIGARCH`/`FIEGARCH`), `--range` (`array_float = [-3, 3]`, 2 increasing bounds), `--n-points` (`int = 200`). Returns `shock` and `variance` columns. |
| `math.robust-inv` | `frdc math robust-inv` | `null` *(handler calls `MEM.robust_inv`)* | `--matrix*` (`path`, must be square), `--rcond-tol` (`float`, `0` disables guard), `--silent` (`bool = true`). Condition-number guard with Moore-Penrose pseudoinverse fallback. |
| `math.safe-cholesky` | `frdc math safe-cholesky` | `null` *(handler calls `MEM.safe_cholesky`)* | `--matrix*` (`path`, must be square), `--rel-jitter` (`float = 1e-10`), `--silent` (`bool = true`). Lower Cholesky factor with scale-relative diagonal jitter. |

`math.wild-cluster` is the sole `math` op that defaults to a `90%` confidence interval (aligned with causal/micro conventions), produces a serializable handle, and supports `frdc plot`.[^docs-contract][^src-math] Note that `math.robust-inv` and `math.safe-cholesky` leave `upstream_fn = null` in their `OpSpec` registrations while their handlers invoke `MEM.robust_inv` and `MEM.safe_cholesky` directly, throwing `spec/dimension-mismatch` (exit `4`) for non-square inputs.[^src-math]

# Examples

```bash
# Andrews automatic-bandwidth HAC long-run variance on Denmark series
frdc math lrvar --data :denmark --col LRM --kernel qs --bandwidth andrews --prewhiten

# Wild cluster bootstrap (90% CI default) on a fitted regression handle
frdc math wild-cluster --handle reg.jld2 --coefficient x1 --clusters clusters.csv --weights webb --n-boot 999 --save wc.jld2

# Safe Cholesky factor on an inline matrix
frdc math safe-cholesky --matrix '[[1.0,1.0],[1.0,1.0]]' --rel-jitter 1e-10
```

# See also

* [CLI Invocation Grammar, Shadowing Aliases, Envelope v2 Contract, and RFC 6902 Self-Healing](cli-grammar-envelope.md) - `90%` CI convention covering `math.wild-cluster`.
* [Tri-Backend Publication Tables, AEA/BibTeX Citations, and Headless 348-Type SVG/PNG/PDF/HTML Plotting](reporting-plotting.md) - Plotting `math.wild-cluster` handles and rendering report tables.

[^src-math]: Friedman-cli math pillar handlers and registrations
[^docs-contract]: Friedman-cli Agent Contract
[^src-container-hints]: Friedman-cli 2D JSON matrix parser and container hints
