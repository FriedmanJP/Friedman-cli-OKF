# Vendored OKF v0.3 viewer — attribution

The `viewer/` and `bundle/document.py` files in this directory are vendored
from the [open-knowledge-format](https://github.com/open-knowledge-format/open-knowledge-format)
reference agent (Copyright 2026 Google LLC, Apache License 2.0) at upstream
commit `dfef2d15` (OKF v0.3), instead of installing the full `reference-agent`
package (which would pull `google-adk` and `google-cloud-bigquery` just to
render the static viewer).

Upstream paths:

- `src/reference_agent/viewer/generator.py`
- `src/reference_agent/viewer/templates/viz.html`
- `src/reference_agent/viewer/static/viz.js`
- `src/reference_agent/viewer/static/viz.css`
- `src/reference_agent/bundle/document.py` (unmodified)

Local patches (each marked with a `FriedmanJP/Friedman-cli-OKF`
comment at the edit site):

`viewer/generator.py`:

1. Import `bundle.document` instead of `reference_agent.bundle.document`
   (vendored layout).
2. `_TYPE_PALETTE` adds colors for this bundle's `Feature` and `Package`
   types.
3. `_walk_concepts` skips `.md` files without a non-empty `type` (OKF v0.3 §3.2).
4. Nodes carry a `domain` (top-level directory) for the domain filter.
5. `generate_visualization` takes `repo_url` and fills `__BUNDLE_REPO__`
   for per-concept view-source links.

`viewer/templates/viz.html`:

6. Viewport meta tag for narrow screens.
7. Domain-filter `<select>` in the controls.
8. View-source row in the detail panel.
9. `window.BUNDLE_REPO` placeholder.
10. Concentric selected as default layout option.

`viewer/static/viz.js`:

11. CDN-load guard rendering a notice instead of a dead page.
12. Composable search + type + domain filtering (search covers title, id,
    tags, description, and body text).
13. OKF v0.3 `[^source-id]` footnote superscript rendering linked to
    `sources` entries.
14. Internal hrefs use `#/concept/<id>`, and initial selection prefers
    `type === "Package"`.
15. Concentric is the initial Cytoscape layout.

`viewer/static/viz.css`:

16. Inline `.fn-ref` footnote superscript styling.
17. Responsive stacking of the graph/detail panes below 900px.
