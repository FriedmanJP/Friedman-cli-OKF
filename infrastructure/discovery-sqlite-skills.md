---
type: Feature
title: "Zero-Boot FRDCACHE v3 Schema Discovery, SQLite+FTS5 Concept Search, and Offline Agent Skills"
description: "Progressive 3-depth Draft 2020-12 schema introspection, 48-byte FRDCACHE v3 binary pack loading, unified SQLite 3.55.0 FTS5 concept and alias search with virtual-ID self-healing, and offline 5-file Agent Skill printing and installation."
resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/core_handle.jl
tags: [infrastructure, discovery, schema, frdcache, sqlite, fts5, skills, control]
generated: { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:47:44Z" }
verified:
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-23T23:47:25Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2026-12-27T18:45:00Z" }
  - { by: "antigravity/gemini-helium-xhigh", at: "2027-01-01T16:48:41Z", method: "machine-confirmed" }
sources:
  - id: src-core-handle
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/pillars/core_handle.jl
    title: "Friedman-cli core/control op handlers source"
  - id: src-embedded-docs
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/engine/embedded_docs.jl
    title: "Friedman-cli embedded docs and skills loader source"
  - id: src-sqlite-bridge
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/engine/sqlite_bridge.jl
    title: "Friedman-cli Julia SQLite C ABI bridge source"
  - id: tools-fastpath
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/tools/gen_fastpath_pack.jl
    title: "FRDCACHE v3 binary pack generator"
  - id: tools-search-db
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/tools/gen_search_db.jl
    title: "SQLite+FTS5 search catalog generator"
  - id: tools-okf-ingest
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/tools/okf_ingest.jl
    title: "Optional Tier-3 OKF v0.3 concept harvester"
  - id: c-thin
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/packaging/thin_wrapper/frdc_thin.c
    title: "C99 thin wrapper CLI fastpath source"
  - id: c-thin-h
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/packaging/thin_wrapper/frdc_thin.h
    title: "C99 thin wrapper and FRDCACHE v3 header"
  - id: c-search-sqlite
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/packaging/thin_wrapper/search_sqlite.c
    title: "C99 SQLite+FTS5 search engine source"
  - id: c-sqlite-h
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/packaging/thin_wrapper/sqlite3.h
    title: "Amalgamated SQLite 3.55.0 header"
  - id: schema-search-catalog
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/schema/search_catalog.toml
    title: "Search catalog TOML source"
  - id: src-parser
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/src/cli/parser.jl
    title: "Friedman-cli prefix-flag candidate ranker source"
  - id: docs-arch
    resource: https://github.com/FriedmanJP/Friedman-cli/blob/280424bc/docs/src/internals/architecture.md
    title: "Friedman-cli Runtime Architecture"
---

This concept covers the three `control` discovery and Agent Skill operations (`schema`, `skill.print`, `skill.install`) together with the zero-Julia C99 `FRDCACHE v3` metadata pack and unified SQLite+FTS5 search engine that power them in `< 10 ms` cold CLI startup (`< 1 ms` in-process inside MCP).[^docs-arch][^src-core-handle]

# `FRDCACHE v3` binary metadata pack

`tools/gen_fastpath_pack.jl` serializes the live registry (461 operations with `cost_class`, `base_mem_mb`, and `pure_compute` metadata, 12 pillars, Draft 2020-12 JSON Schemas, pre-built 7 MCP control + 11 pillar router specs, `mcp_instructions`, 4 Documenter-lowered `mcp_resources`, and the 5-file `skill_bundle`), compresses it with RFC-1950 zlib (`Zlib_jll` level 6), and writes `share/frdc/cli_cache.bin` (overridable via `FRDC_CACHE_PACK`) with a 48-byte little-endian header:[^tools-fastpath][^c-thin-h][^docs-arch]

| Offset | Size | Type | Field | Description |
|---|---|---|---|---|
| `0` | `8` | `char[8]` | `magic` | Exact ASCII `"FRDCACHE"` (no NUL terminator) |
| `8` | `4` | `uint32_t` | `version` | Format version `3` |
| `12` | `4` | `uint32_t` | `flags` | Bit `0` (`0x01`): RFC-1950 zlib compressed; `0`: raw UTF-8 JSON |
| `16` | `4` | `uint32_t` | `crc32` | IEEE 802.3 CRC-32 (`0xEDB88320`) over `comp_len` bytes |
| `20` | `4` | `uint32_t` | `raw_len` | Uncompressed UTF-8 JSON length (`<= 64 MiB`) |
| `24` | `4` | `uint32_t` | `comp_len` | Stored payload length following byte `47` |
| `28` | `8` | `uint64_t` | `source_stamp` | `0` for reproducible release packs; mtime stamp in dev builds |
| `36` | `4` | `uint32_t` | `op_count` | Registered operation count (`461`) |
| `40` | `4` | `uint32_t` | `pillar_count` | Registered pillar count (`12`) |
| `44` | `4` | `uint32_t` | `reserved` | Must be `0` |

`frdc_thin.c` loads the pack lazily: `--version`, `daemon.*`, `job.*`, daemon-routed compute, and `schema --search`/`--concept` (both JSON and `--out-format text`) skip `frdc_pack_load()` entirely (`< 1 ms` for `--version`/`daemon.*`, `~2–3 ms` cold CLI for direct-JSON SQLite search), while Depth 0–2 `schema` (and positional arg disambiguation), `--help`, `skill`, and `serve --mcp` verify exact file length (`48 + comp_len`), `magic`, `version == 3`, `reserved == 0`, and CRC-32 before decompressing with `miniz_tinfl` and parsing with `yyjson`.[^c-thin][^docs-arch] In `schema --search` JSON mode, `bin/frdc` streams `frdc_search_query_json()` straight to stdout with zero `yyjson` re-serialization; `frdc schema --out-format text` also renders directly in C99 in `< 10 ms`.[^c-thin] Missing or corrupt packs cause `ensure_pack_loaded()` to fall back cleanly to the Julia engine (`frdc_exec_engine_direct`).[^c-thin]

# SQLite `3.55.0` FTS5 catalog, optional Tier-3 OKF search, and virtual-ID self-healing

All search queries (`frdc schema --search`, `frdc schema --concept`, virtual-ID alias self-healing, and MCP `frdc_discover`/`frdc_schema`/`frdc://okf/{concept_id}`) route through one C ABI engine (`packaging/thin_wrapper/search_sqlite.c` + amalgamated SQLite `3.55.0`): statically linked into `bin/frdc` and compiled into `lib/libfrdc_sqlite.{so,dylib,dll}` for Julia's zero-SQL bridge (`src/engine/sqlite_bridge.jl`).[^c-search-sqlite][^c-sqlite-h][^src-sqlite-bridge][^docs-arch]

`tools/gen_search_db.jl` compiles `schema/search_catalog.toml` into `share/frdc/frdc_search.sqlite` (configurable via `FRDC_SEARCH_DB`, `FRDC_SQLITE_LIB`, and opt-in NDJSON query logging via `FRDC_SEARCH_LOG`). In `280424bc`, the TOML source declares **52** concepts, **461** operations, **105** workflow edges, **1,326** acronym/alias entries (+5 in `v2.1.2`: `"data list"`, `"list datasets"`, and `"example datasets"` on `data.example`, plus `"preset list"` and `"list presets"` on `structural.preset`, each with `implied = { list = true }` and `--list` hint), and **81** `virtual_ids`, and `gen_search_db.jl` additionally auto-harvests discriminative `ParamSpec.choices` into the `strict_aliases` table under three `match_kind` values: `acronym`, `virtual_op`, and `param_choice`.[^schema-search-catalog][^tools-search-db] `ops` also stores `flags_json` and `bool_flags_json` (optional on older DBs): `search_sqlite.c` boosts `<prefix> <flag>` queries by `+45.0 + authority * 20.0` (skipping short stopwords `an`, `as`, `at`, `by`, `in`, `is`, `no`, `of`, `on`, `or`, `to`) while `src/cli/parser.jl` (`_rank_prefix_flag_candidates`) breaks ties using `_PREFIX_FLAG_AUTHORITY` (`data.example => 100`, `structural.preset => 100`).[^tools-search-db][^c-search-sqlite][^src-parser] When an agent passes a common virtual ID such as `estimate.regression.ols`, `test.dm`, or `estimate.panel.fe`, the search engine returns the canonical target op plus implied-parameter guidance and an RFC 6902 `/op` patch.[^tools-search-db]

When `--okf-dir <path>` or `FRDC_OKF_DIR` points at an OKF v0.3 bundle directory, `tools/okf_ingest.jl` harvests non-deprecated `type: Feature` markdown cards (skipping `index.md`, `log.md`, `README.md`, `scripts/`, `site/`, and hidden directories) into optional `okf_concepts` and `okf_fts` tables inside `frdc_search.sqlite`; when unset, both tables are omitted cleanly.[^tools-okf-ingest][^tools-search-db] When present, `frdc_search_query_json` attaches `okf_matches` (with `uri = "frdc://okf/<id>"`, `domain`, `primary_ops`, `source_url`) whenever `--okf` is passed or primary matches are weak/empty, and `frdc_search_read_okf_json` serves full card markdown (`body_md`).[^c-search-sqlite][^src-sqlite-bridge]

# Operations (`control` pillar, 3 ops)

| Operation | CLI Command | Parameters (Flags, Type, Default, Bounds) | Behavior |
|---|---|---|---|
| `schema` | `frdc schema` | `--pillar` (`string`), `--op` (`string`), `--search` (`string`), `--pillars` (`string`, CSV mask or `'all'`), `--limit` (`int = 15`, `min = 1`), `--okf` (`bool = false`), `--concept` (`string`) | Progressive 3-depth Draft 2020-12 JSON Schema discovery: Depth 0 (no args, 12 pillars & counts), Depth 1 (`--pillar`), Depth 2 (`--op`), FTS5 `--search` (`--okf` includes Tier-3 OKF guides), and `--concept` lookup (built-in catalog or OKF card). Positional shorthand `frdc schema [<pillar>\|<op>]` accepted. |
| `skill.install` | `frdc skill install` | `--target` (`path`, confined to `FRDC_DATA_ROOT`), `--agent` (`symbol{generic,claude,codex,antigravity,cursor} = 'generic'`), `--force` (`bool = false`) | Installs the offline 5-file Agent Skill bundle (`SKILL.md`, `references/recipes.md`, `references/structural-dsl.md`, `references/error-recovery.md`, `references/overwatch-env.md`) from repo or `FRDCACHE v3`. If `SKILL.md` already exists without `--force`, throws `data/already-exists` (exit `3`, `retryable = false`, `fixable_by_args = true`, RFC 6902 `"add"` `/params/force = true`, `schema_ref = "frdc://schema/skill.install"`). |
| `skill.print` | `frdc skill print` | `--file` (`string = 'SKILL.md'`) | Prints an embedded Agent Skill Markdown file offline; accepts aliases `SKILL.md`, `skill`, `recipes`, `structural-dsl`, `error-recovery`, and `overwatch-env` (plus `.md`/`references/` forms). |

All three operations have `upstream_fn = null`, `accepts_handle = false`, `produces_handle = false`, and `supports_plot = false` in `src/pillars/core_handle.jl`.[^src-core-handle][^src-embedded-docs]

# Examples

```bash
# Depth 0 -> FTS5 search (plus optional OKF guides) -> concept lookup -> Depth 2 full schema
frdc schema --out-format text
frdc schema --search "cointegration rank" --okf --limit 10
frdc schema --concept timeseries/arima
frdc schema --op estimate.multivariate.var

# Offline Agent Skill inspection and installation
frdc --format text skill print --file recipes
frdc skill install --agent claude --force
```

# See also

* [CLI Invocation Grammar, Shadowing Aliases, Envelope v2 Contract, and RFC 6902 Self-Healing](cli-grammar-envelope.md) - Canonical `frdc://schema/<op_id>` references emitted on errors.
* [Model Context Protocol (MCP) Zero-Julia C99 Proxy, Topologies, Resources, and 64 KiB Auto-Spill](mcp-server.md) - In-process `frdc_discover`, `frdc_schema`, and `frdc://docs/skill` serving from the same pack and SQLite catalog.

[^src-core-handle]: Friedman-cli core/control op handlers source
[^src-embedded-docs]: Friedman-cli embedded docs and skills loader source
[^src-sqlite-bridge]: Friedman-cli Julia SQLite C ABI bridge source
[^tools-fastpath]: FRDCACHE v3 binary pack generator
[^tools-search-db]: SQLite+FTS5 search catalog generator
[^tools-okf-ingest]: Optional Tier-3 OKF v0.3 concept harvester
[^c-thin]: C99 thin wrapper CLI fastpath source
[^c-thin-h]: C99 thin wrapper and FRDCACHE v3 header
[^c-search-sqlite]: C99 SQLite+FTS5 search engine source
[^c-sqlite-h]: Amalgamated SQLite 3.55.0 header
[^schema-search-catalog]: Search catalog TOML source
[^src-parser]: Friedman-cli prefix-flag candidate ranker source
[^docs-arch]: Friedman-cli Runtime Architecture
