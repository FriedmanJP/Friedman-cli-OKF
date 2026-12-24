// Copyright 2026 Google LLC
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
(function () {
  // FriedmanJP/Friedman-cli-OKF: graceful notice when the CDN
  // libraries (cytoscape/marked) fail to load instead of a dead page.
  if (typeof cytoscape === "undefined" || typeof marked === "undefined") {
    document.getElementById("graph").innerHTML =
      "<p class='muted' style='padding:24px'>Viewer libraries failed to load. " +
      "This page needs network access to cdn.jsdelivr.net for Cytoscape.js and marked.js.</p>";
    return;
  }
  const bundle = window.BUNDLE;
  const bundleName = window.BUNDLE_NAME;
  document.title = `${bundleName} — OKF Viewer`;
  document.getElementById("bundle-name").textContent = bundleName;

  // Populate type filter
  const typeSelect = document.getElementById("filter-type");
  for (const t of bundle.types) {
    const opt = document.createElement("option");
    opt.value = t;
    opt.textContent = t;
    typeSelect.appendChild(opt);
  }

  // FriedmanJP/Friedman-cli-OKF: domain filter. Domains are the
  // top-level bundle directories (root concepts group under "(root)").
  const domains = [...new Set(bundle.nodes.map((n) => n.data.domain || "(root)"))].sort();
  const domainSelect = document.getElementById("filter-domain");
  for (const d of domains) {
    const opt = document.createElement("option");
    opt.value = d;
    opt.textContent = d;
    domainSelect.appendChild(opt);
  }

  // Build reverse-link index for backlinks
  const backlinks = {};
  for (const edge of bundle.edges) {
    const { source, target } = edge.data;
    (backlinks[target] ||= []).push(source);
  }

  // Look up node label/type by id
  const nodeIndex = {};
  for (const n of bundle.nodes) nodeIndex[n.data.id] = n.data;

  const cy = cytoscape({
    container: document.getElementById("graph"),
    elements: [...bundle.nodes, ...bundle.edges],
    style: [
      {
        selector: "node",
        style: {
          "background-color": "data(color)",
          "label": "data(label)",
          "color": "#0f172a",
          "font-size": 11,
          "text-valign": "bottom",
          "text-margin-y": 4,
          "text-wrap": "wrap",
          "text-max-width": 120,
          "width": "data(size)",
          "height": "data(size)",
          "border-width": 1,
          "border-color": "#0f172a",
        },
      },
      {
        selector: "node[?stale]",
        style: {
          "border-width": 2,
          "border-color": "#b91c1c",
          "border-style": "dashed",
        },
      },
      {
        selector: 'node[status = "deprecated"]',
        style: {
          "opacity": 0.55,
        },
      },
      {
        selector: "node:selected",
        style: {
          "border-width": 3,
          "border-color": "#f59e0b",
        },
      },
      {
        selector: "edge",
        style: {
          "width": 1.5,
          "line-color": "#cbd5e1",
          "target-arrow-color": "#cbd5e1",
          "target-arrow-shape": "triangle",
          "curve-style": "bezier",
          "arrow-scale": 0.9,
        },
      },
      {
        selector: "edge:selected",
        style: {
          "line-color": "#f59e0b",
          "target-arrow-color": "#f59e0b",
          "width": 2.5,
        },
      },
      {
        selector: ".dim",
        style: { "opacity": 0.15 },
      },
    ],
    // FriedmanJP/Friedman-cli-OKF: concentric is the default layout.
    layout: { name: "concentric", animate: false, padding: 30 },
    wheelSensitivity: 0.2,
  });

  cy.on("tap", "node", (evt) => showDetail(evt.target.id()));
  cy.on("tap", (evt) => {
    if (evt.target === cy) clearSelection();
  });

  document.getElementById("layout").addEventListener("change", (e) => {
    cy.layout({ name: e.target.value, animate: false, padding: 30 }).run();
  });

  document.getElementById("reset").addEventListener("click", () => {
    document.getElementById("search").value = "";
    typeSelect.value = "";
    domainSelect.value = "";
    applyFilters();
    cy.fit(null, 30);
    clearSelection();
  });

  // FriedmanJP/Friedman-cli-OKF: search covers description and
  // body text too (precomputed once), and composes cleanly with type & domain filters.
  const searchIndex = {};
  for (const n of bundle.nodes) {
    const d = n.data;
    searchIndex[d.id] = (
      (d.label || "") + " " + d.id + " " +
      (d.tags || []).join(" ") + " " + (d.description || "") + " " +
      (bundle.bodies[d.id] || "")
    ).toLowerCase();
  }

  function applyFilters() {
    const q = document.getElementById("search").value.trim().toLowerCase();
    const t = typeSelect.value;
    const dom = domainSelect.value;
    cy.nodes().forEach((n) => {
      const matchQ = !q || searchIndex[n.id()].includes(q);
      const matchT = !t || n.data("type") === t;
      const matchD = !dom || (n.data("domain") || "(root)") === dom;
      n.toggleClass("dim", !(matchQ && matchT && matchD));
    });
    cy.edges().forEach((edge) => {
      edge.toggleClass("dim", edge.source().hasClass("dim") || edge.target().hasClass("dim"));
    });
  }

  document.getElementById("search").addEventListener("input", applyFilters);
  typeSelect.addEventListener("change", applyFilters);
  domainSelect.addEventListener("change", applyFilters);

  function clearSelection() {
    cy.elements().unselect();
    document.getElementById("detail-empty").hidden = false;
    document.getElementById("detail-content").hidden = true;
  }

  // FriedmanJP/Friedman-cli-OKF: format OKF v0.3 [^source-id]
  // footnotes cleanly for marked.js v12.
  function renderBodyWithFootnotes(rawBody, sources) {
    const sourceMap = {};
    for (const s of sources || []) {
      if (s && s.id) sourceMap[String(s.id)] = s;
    }
    const defs = {};
    const cleanedLines = [];
    let inFence = null;
    for (const line of rawBody.split("\n")) {
      const trimmed = line.trimStart();
      if (!inFence && (trimmed.startsWith("```") || trimmed.startsWith("~~~"))) {
        inFence = trimmed.slice(0, 3);
        cleanedLines.push(line);
        continue;
      }
      if (inFence) {
        if (trimmed.startsWith(inFence)) inFence = null;
        cleanedLines.push(line);
        continue;
      }
      const m = line.match(/^\[\^([^\]\s]+)\]:\s*(.+)$/);
      if (m) {
        defs[m[1]] = m[2].trim();
      } else {
        cleanedLines.push(line);
      }
    }
    let html = marked.parse(cleanedLines.join("\n"), { breaks: false, gfm: true });
    html = html.replace(/\[\^([^\]\s]+)\]/g, (full, id) => {
      const s = sourceMap[id];
      const title = (s && s.title) || defs[id] || id;
      if (s && s.resource && /^https?:\/\//.test(s.resource)) {
        return `<sup class="fn-ref"><a href="${s.resource}" title="${title.replace(/"/g, "&quot;")}" target="_blank" rel="noopener">[${id}]</a></sup>`;
      }
      return `<sup class="fn-ref" title="${title.replace(/"/g, "&quot;")}">[${id}]</sup>`;
    });
    return html;
  }

  function showDetail(conceptId) {
    const data = nodeIndex[conceptId];
    if (!data) return;
    cy.elements().unselect();
    const node = cy.getElementById(conceptId);
    if (node) node.select();

    document.getElementById("detail-empty").hidden = true;
    const content = document.getElementById("detail-content");
    content.hidden = false;

    const chip = document.getElementById("detail-type");
    chip.textContent = data.type;
    chip.style.background = data.color;

    document.getElementById("detail-title").textContent = data.label;
    document.getElementById("detail-id").textContent = conceptId;
    document.getElementById("detail-description").textContent = data.description || "—";

    const resourceEl = document.getElementById("detail-resource");
    resourceEl.innerHTML = "";
    if (data.resource) {
      const a = document.createElement("a");
      a.href = data.resource;
      a.textContent = data.resource;
      a.target = "_blank";
      a.rel = "noopener";
      a.className = "external";
      resourceEl.appendChild(a);
    } else {
      resourceEl.textContent = "—";
    }

    const tagsEl = document.getElementById("detail-tags");
    tagsEl.innerHTML = "";
    if (data.tags && data.tags.length) {
      for (const t of data.tags) {
        const span = document.createElement("span");
        span.className = "tag";
        span.textContent = t;
        tagsEl.appendChild(span);
      }
    } else {
      tagsEl.textContent = "—";
    }

    // OKF v0.3 signal badges: status, trust tier, staleness.
    const badgesEl = document.getElementById("detail-badges");
    badgesEl.innerHTML = "";
    const status = data.status || "stable";
    badgesEl.appendChild(makeBadge(status, "status-" + status));
    const tier = data.trust_tier || "unverified";
    badgesEl.appendChild(makeBadge(tier.replace(/-/g, " "), "trust-" + tier));
    if (data.stale) {
      const label = data.stale_after ? `stale (since ${data.stale_after})` : "stale";
      badgesEl.appendChild(makeBadge(label, "stale"));
    } else if (data.stale_after) {
      badgesEl.appendChild(makeBadge(`stale after ${data.stale_after}`, "fresh"));
    }

    document.getElementById("detail-generated").textContent = formatActorEvent(data.generated);

    const verifiedEl = document.getElementById("detail-verified");
    const verified = data.verified || [];
    if (verified.length) {
      verifiedEl.textContent = verified.map(formatActorEvent).join("; ");
    } else {
      verifiedEl.textContent = "—";
    }

    const sourcesEl = document.getElementById("detail-sources");
    sourcesEl.innerHTML = "";
    const sources = data.sources || [];
    if (sources.length) {
      const ul = document.createElement("ul");
      ul.className = "sources-list";
      for (const s of sources) {
        const li = document.createElement("li");
        const label = s.title || s.resource || s.id || "source";
        if (s.resource && /^https?:\/\//.test(s.resource)) {
          const a = document.createElement("a");
          a.href = s.resource;
          a.textContent = label;
          a.target = "_blank";
          a.rel = "noopener";
          a.className = "external";
          li.appendChild(a);
        } else {
          li.textContent = s.resource ? `${label} (${s.resource})` : label;
        }
        ul.appendChild(li);
      }
      sourcesEl.appendChild(ul);
    } else {
      sourcesEl.textContent = "—";
    }

    const body = bundle.bodies[conceptId] || "";
    const bodyEl = document.getElementById("detail-body");
    bodyEl.innerHTML = renderBodyWithFootnotes(body, sources);
    rewriteInternalLinks(bodyEl, conceptId);

    // FriedmanJP/Friedman-cli-OKF: view-source link to the
    // concept file in the bundle repository (hidden when unconfigured).
    const srcDt = document.getElementById("detail-source-dt");
    const srcDd = document.getElementById("detail-source-dd");
    const srcLink = document.getElementById("detail-source");
    if (window.BUNDLE_REPO) {
      srcDt.hidden = false;
      srcDd.hidden = false;
      srcLink.href = window.BUNDLE_REPO + conceptId + ".md";
    } else {
      srcDt.hidden = true;
      srcDd.hidden = true;
    }

    const bl = backlinks[conceptId] || [];
    const blSection = document.getElementById("detail-backlinks");
    const blList = document.getElementById("backlinks-list");
    blList.innerHTML = "";
    if (bl.length) {
      blSection.hidden = false;
      for (const src of bl) {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.textContent = nodeIndex[src]?.label || src;
        a.dataset.target = src;
        a.addEventListener("click", () => showDetail(src));
        li.appendChild(a);
        const muted = document.createElement("span");
        muted.className = "muted";
        muted.textContent = ` (${src})`;
        li.appendChild(muted);
        blList.appendChild(li);
      }
    } else {
      blSection.hidden = true;
    }

    cy.animate({ center: { eles: node }, zoom: Math.max(cy.zoom(), 1.0) }, { duration: 200 });
  }

  function makeBadge(text, cls) {
    const span = document.createElement("span");
    span.className = "badge " + cls;
    span.textContent = text;
    return span;
  }

  function formatActorEvent(event) {
    if (!event || !event.by) return "—";
    return event.at ? `${event.by} · ${event.at}` : String(event.by);
  }

  // Resolve a link target to a concept id (OKF v0.3 §6): a leading "/" is the
  // bundle root; any other target is relative to the linking concept.
  function resolveTarget(href, fromId) {
    let path = href.split("#")[0].split("?")[0];
    if (!path.endsWith(".md") || /^[a-z][a-z0-9+.-]*:/i.test(path)) return null;
    try {
      path = decodeURIComponent(path);
    } catch (e) {
      return null;
    }
    const parts = path.startsWith("/") ? [] : fromId.split("/").slice(0, -1);
    for (const seg of path.split("/")) {
      if (seg === "" || seg === ".") continue;
      if (seg === "..") {
        if (!parts.length) return null;
        parts.pop();
      } else {
        parts.push(seg);
      }
    }
    return parts.join("/").slice(0, -3);
  }

  function rewriteInternalLinks(root, fromId) {
    root.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (!href) return;
      const target = resolveTarget(href, fromId);
      if (target && nodeIndex[target]) {
        a.className = "internal";
        a.setAttribute("href", "#/concept/" + target);
        a.addEventListener("click", (e) => {
          e.preventDefault();
          showDetail(target);
        });
        return;
      }
      a.className = "external";
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener");
    });
  }

  // Auto-show the package overview if available, else dataset or first concept
  const initial =
    bundle.nodes.find((n) => n.data.type === "Package") ||
    bundle.nodes.find((n) => n.data.type === "BigQuery Dataset") ||
    bundle.nodes[0];
  if (initial) showDetail(initial.data.id);
})();
