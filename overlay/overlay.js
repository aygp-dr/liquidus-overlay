/* liquidus admin command overlay — pure third-party JS, injectable via a single
 * <script> tag. Zero framework, zero build step, no Solidus-core coupling.
 *
 * Layers onto a running Solidus admin: derives its command registry from the
 * PINNED OpenAPI spec (registry.json, built mechanically from the 33 tags) and
 * resolves records against the LIVE platform API at the same origin. No mock.
 *
 * Config (set by the injected snippet before this script loads):
 *   window.LIQUIDUS_OVERLAY = {
 *     baseUrl:    "",                 // same-origin by default -> the live admin
 *     apiPrefix:  "/api/v2/platform",
 *     bearer:     "liquidus-dev-stub",// presence-only under the contract (F4)
 *     registryUrl:"/overlay/registry.json",
 *     backend:    "live",            // "live" | "preview" — provenance label only
 *     trigger:    { key: "j", meta: true, ctrl: true }, // Cmd/Ctrl-J
 *   }
 *
 * Instrumentation invariant (CLAUDE.md): every result panel carries a governance
 * tuple — provenance is rendered, never bare data.
 */
(function () {
  "use strict";
  if (window.__liqOverlayLoaded) return;
  window.__liqOverlayLoaded = true;

  var G = window.LIQUIDUS_OVERLAY || {};
  var CFG = Object.assign(
    {
      baseUrl: "",
      bearer: "liquidus-dev-stub",
      registryUrl: "/overlay/registry.json",
      backend: "live",
      trigger: { key: "j", meta: true, ctrl: true },
      frecencyKey: "liq.frecency.v1",
    },
    G
  );
  // Spree/Solidus-conventional config: SPREE_URL (API base, e.g. "/api") and
  // SPREE_TOKEN (spree_api_key). Explicit LIQUIDUS_OVERLAY fields take precedence.
  if (window.SPREE_URL != null && !("baseUrl" in G)) CFG.baseUrl = window.SPREE_URL;
  if (window.SPREE_TOKEN != null && !("bearer" in G)) CFG.bearer = window.SPREE_TOKEN;

  var registry = { provenance: { source: "?", spec_sha: "?", backend: CFG.backend }, commands: [] };
  var state = { open: false, mode: "command", cmd: null, results: [], sel: 0, lastFocus: null, seq: 0 };

  // ---- frecency (recency-decayed frequency) --------------------------------
  function frec() {
    try { return JSON.parse(localStorage.getItem(CFG.frecencyKey) || "{}"); } catch (e) { return {}; }
  }
  function bump(id) {
    var f = frec();
    var e = f[id] || { n: 0, t: 0 };
    e.n += 1; e.t = Date.now();
    f[id] = e;
    try { localStorage.setItem(CFG.frecencyKey, JSON.stringify(f)); } catch (e2) {}
  }
  function frecScore(id) {
    var e = frec()[id];
    if (!e) return 0;
    var ageDays = (Date.now() - e.t) / 86400000;
    return e.n * Math.exp(-ageDays / 7); // 1-week half-ish life
  }

  // ---- fuzzy subsequence score --------------------------------------------
  function score(hay, needle) {
    if (!needle) return 0.001;
    hay = hay.toLowerCase(); needle = needle.toLowerCase();
    var hi = 0, ni = 0, s = 0, streak = 0;
    while (hi < hay.length && ni < needle.length) {
      if (hay[hi] === needle[ni]) { streak += 1; s += 1 + streak + (hi === 0 ? 2 : 0); ni += 1; }
      else streak = 0;
      hi += 1;
    }
    return ni === needle.length ? s : -1;
  }

  // ---- registry command matching (the M-x tier) ----------------------------
  function matchCommands(q) {
    var terms = q.trim().split(/\s+/);
    var head = terms[0] || "";
    return registry.commands
      .map(function (c) {
        var best = Math.max(score(c.title, head), score((c.keywords || []).join(" "), head));
        return { c: c, s: best + frecScore(c.id) * 0.5 };
      })
      .filter(function (r) { return r.s > -1; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, 8)
      .map(function (r) {
        return {
          id: r.c.id,
          kind: r.c.kind,
          title: r.c.title,
          sub: r.c.kind === "lookup" ? r.c.hint : r.c.opCount + " ops",
          run: function () { activate(r.c); },
        };
      });
  }

  // ---- live API lookup (the record tier) -----------------------------------
  function apiUrl(cmd, query) {
    var p = cmd.endpoint.path.replace(/\{[^}]+\}/g, ""); // collection path
    var u = CFG.baseUrl + p;
    // Ransack-style contains filter — the mechanical Solidus search convention.
    if (query) u += (p.indexOf("?") < 0 ? "?" : "&") + "q%5Bname_or_number_cont%5D=" + encodeURIComponent(query);
    return u;
  }
  function lookup(cmd, query, seq) {
    fetch(apiUrl(cmd, query), { headers: { Authorization: "Bearer " + CFG.bearer, Accept: "application/json" } })
      .then(function (r) { return r.ok ? r.json() : { data: [], _err: r.status }; })
      .then(function (body) {
        if (seq !== state.seq) return; // stale response, a newer keystroke won
        var rows = (body.data || []).slice(0, 8).map(function (rec) {
          var a = rec.attributes || rec;
          var label = a.number || a.name || a.email || a.sku || ("#" + (rec.id || "?"));
          return {
            id: cmd.id + ":" + (rec.id || label),
            kind: rec.type || cmd.tag.toLowerCase(),
            title: String(label),
            sub: a.state || a.price || "",
            run: function () { bump(cmd.id); openRecord(cmd, rec); },
          };
        });
        if (!rows.length) rows = [{ id: "none", kind: "empty", title: body._err ? "API " + body._err : "no matches", sub: "", run: function () {} }];
        render(rows);
      })
      .catch(function () { if (seq === state.seq) render([{ id: "err", kind: "empty", title: "request failed", sub: "", run: function () {} }]); });
  }

  // ---- actions -------------------------------------------------------------
  function activate(cmd) {
    bump(cmd.id);
    if (cmd.kind === "lookup") {
      state.mode = "lookup"; state.cmd = cmd;
      els.input.value = ""; els.input.placeholder = cmd.hint + "  (live " + cmd.tag + ")";
      onQuery("");
    } else {
      openRecord(cmd, null); // nav: in a real admin, route to the index
    }
  }
  function openRecord(cmd, rec) {
    // Injected build overrides this to actually navigate/route. Default: log + close.
    var path = cmd.endpoint ? cmd.endpoint.path.replace(/\{[^}]+\}/g, rec ? rec.id : "") : "";
    (window.LIQUIDUS_OVERLAY_NAV || function (p) { console.log("[liquidus] navigate ->", p, rec || ""); })(path, cmd, rec);
    close();
  }

  // ---- query dispatch ------------------------------------------------------
  var debounceT = null;
  function onQuery(q) {
    state.seq += 1;
    var seq = state.seq;
    if (state.mode === "lookup") {
      clearTimeout(debounceT);
      debounceT = setTimeout(function () { lookup(state.cmd, q.trim(), seq); }, 180);
    } else {
      render(matchCommands(q));
    }
  }

  // ---- rendering -----------------------------------------------------------
  var els = {};
  function render(rows) {
    state.results = rows;
    if (state.sel >= rows.length) state.sel = 0;
    els.list.innerHTML = "";
    if (!rows.length) {
      var li = document.createElement("li");
      li.className = "liq-empty"; li.textContent = "no commands";
      els.list.appendChild(li);
    }
    rows.forEach(function (row, i) {
      var li = document.createElement("li");
      li.className = "liq-opt";
      li.id = "liq-opt-" + i;
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", i === state.sel ? "true" : "false");
      var kbd = i < 9 ? '<span class="liq-kbd">' + (i + 1) + "</span>" : "";
      li.innerHTML =
        '<span class="liq-kind">' + esc(row.kind) + "</span>" +
        '<span class="liq-title">' + esc(row.title) + "</span>" +
        (row.sub ? '<span class="liq-sub">' + esc(row.sub) + "</span>" : "") + kbd;
      li.addEventListener("mousemove", function () { setSel(i); });
      li.addEventListener("click", function () { row.run(); });
      els.list.appendChild(li);
    });
    els.input.setAttribute("aria-activedescendant", rows.length ? "liq-opt-" + state.sel : "");
    var p = registry.provenance || {};
    els.prov.setAttribute("data-backend", CFG.backend);
    els.prov.innerHTML = "source <b>" + esc(p.source || CFG.backend) + "</b> · spec " + esc((p.spec_sha || "?").slice(0, 10)) + " · backend " + esc(CFG.backend);
  }
  function setSel(i) {
    state.sel = i;
    Array.prototype.forEach.call(els.list.children, function (li, idx) {
      if (li.setAttribute) li.setAttribute("aria-selected", idx === i ? "true" : "false");
    });
    els.input.setAttribute("aria-activedescendant", "liq-opt-" + i);
    var cur = els.list.children[i];
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "nearest" });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // ---- open/close + keyboard ----------------------------------------------
  function open() {
    if (state.open) return;
    state.open = true; state.mode = "command"; state.cmd = null; state.sel = 0;
    state.lastFocus = document.activeElement;
    els.root.setAttribute("data-open", "true");
    els.input.value = ""; els.input.placeholder = "Type a command or resource…  (Esc to close)";
    onQuery("");
    els.input.focus();
  }
  function close() {
    state.open = false;
    els.root.setAttribute("data-open", "false");
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
  }
  function onKey(e) {
    var t = CFG.trigger;
    var hit = e.key.toLowerCase() === t.key && ((t.meta && e.metaKey) || (t.ctrl && e.ctrlKey));
    if (hit) { e.preventDefault(); state.open ? close() : open(); return; }
    if (!state.open) return;
    if (e.key === "Escape") { e.preventDefault(); if (state.mode === "lookup") { state.mode = "command"; state.cmd = null; els.input.value = ""; onQuery(""); } else close(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); setSel(Math.min(state.sel + 1, state.results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSel(Math.max(state.sel - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); var r = state.results[state.sel]; if (r) r.run(); }
    else if (e.altKey && /^[1-9]$/.test(e.key)) { e.preventDefault(); var r2 = state.results[+e.key - 1]; if (r2) r2.run(); }
  }

  // ---- mount ---------------------------------------------------------------
  function mount() {
    var root = document.createElement("div");
    root.id = "liq-overlay";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "liquidus command overlay");
    root.setAttribute("data-open", "false");
    root.innerHTML =
      '<div class="liq-panel" role="document">' +
      '<input class="liq-input" type="text" role="combobox" aria-expanded="true" aria-controls="liq-list" aria-autocomplete="list" autocomplete="off" spellcheck="false" />' +
      '<ul class="liq-list" id="liq-list" role="listbox" aria-label="results"></ul>' +
      '<div class="liq-foot"><span class="liq-prov"></span><span>↑↓ move · ↵ open · ⌥1-9 jump · Esc back</span></div>' +
      "</div>";
    document.body.appendChild(root);
    els.root = root;
    els.input = root.querySelector(".liq-input");
    els.list = root.querySelector(".liq-list");
    els.prov = root.querySelector(".liq-prov");
    els.input.addEventListener("input", function () { state.sel = 0; onQuery(els.input.value); });
    root.addEventListener("mousedown", function (e) { if (e.target === root) close(); }); // click backdrop
    document.addEventListener("keydown", onKey, true);

    function useRegistry(reg) {
      registry = reg || { commands: [] };
      if (!registry.provenance) registry.provenance = {};
      registry.provenance.backend = CFG.backend;
    }
    // Paste-able bundle embeds the registry on window.__LIQ_REGISTRY__ so no
    // cross-origin fetch is needed; the harness/hosted asset fetches it instead.
    if (window.__LIQ_REGISTRY__) useRegistry(window.__LIQ_REGISTRY__);
    else
      fetch(CFG.registryUrl)
        .then(function (r) { return r.json(); })
        .then(useRegistry)
        .catch(function () { console.warn("[liquidus] registry load failed:", CFG.registryUrl); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();

  window.liquidusOverlay = { open: open, close: close, config: CFG };
})();
