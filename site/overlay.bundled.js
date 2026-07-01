/* liquidus-overlay bundle — spec acd092fc90 — self-contained.
 * Paste into a Solidus admin console, or host and inject via <script>.
 * Config: set window.LIQUIDUS_OVERLAY BEFORE this script to override
 *   { baseUrl, bearer, backend, trigger:{key,meta,ctrl} }.
 */
(function () {
  if (!document.getElementById("liq-overlay-style")) {
    var s = document.createElement("style");
    s.id = "liq-overlay-style";
    s.textContent = "/* liquidus admin command overlay — scoped under #liq-overlay to avoid colliding\n   with the host admin's styles. All selectors are prefixed; no global resets. */\n#liq-overlay, #liq-overlay * { box-sizing: border-box; }\n\n#liq-overlay {\n  position: fixed;\n  inset: 0;\n  z-index: 2147483000; /* above any admin chrome */\n  display: none;\n  align-items: flex-start;\n  justify-content: center;\n  background: rgba(15, 18, 22, 0.45);\n  backdrop-filter: blur(2px);\n  font: 14px/1.45 ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif;\n}\n#liq-overlay[data-open=\"true\"] { display: flex; }\n\n#liq-overlay .liq-panel {\n  margin-top: 10vh;\n  width: min(640px, 92vw);\n  max-height: 70vh;\n  background: #fff;\n  color: #16181d;\n  border-radius: 12px;\n  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(0, 0, 0, 0.06);\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n}\n@media (prefers-color-scheme: dark) {\n  #liq-overlay .liq-panel { background: #1c1f26; color: #e7e9ee; box-shadow: 0 20px 60px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.08); }\n}\n\n#liq-overlay .liq-input {\n  width: 100%;\n  border: 0;\n  outline: 0;\n  padding: 16px 18px;\n  font-size: 17px;\n  background: transparent;\n  color: inherit;\n  border-bottom: 1px solid rgba(128, 128, 128, 0.18);\n}\n#liq-overlay .liq-input::placeholder { color: #9aa0aa; }\n\n#liq-overlay .liq-list { list-style: none; margin: 0; padding: 6px; overflow-y: auto; }\n#liq-overlay .liq-opt {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 9px 12px;\n  border-radius: 8px;\n  cursor: pointer;\n}\n#liq-overlay .liq-opt[aria-selected=\"true\"] { background: rgba(90, 130, 255, 0.15); }\n#liq-overlay .liq-opt .liq-kind {\n  font-size: 11px;\n  text-transform: uppercase;\n  letter-spacing: 0.04em;\n  padding: 2px 6px;\n  border-radius: 5px;\n  background: rgba(128, 128, 128, 0.16);\n  color: #6b7280;\n  flex: none;\n}\n#liq-overlay .liq-opt .liq-title { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n#liq-overlay .liq-opt .liq-sub { color: #9aa0aa; font-size: 12px; flex: none; }\n#liq-overlay .liq-opt .liq-kbd {\n  font: 11px ui-monospace, monospace;\n  color: #6b7280;\n  border: 1px solid rgba(128,128,128,.3);\n  border-bottom-width: 2px;\n  border-radius: 4px;\n  padding: 1px 5px;\n  flex: none;\n}\n\n#liq-overlay .liq-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 7px 12px;\n  border-top: 1px solid rgba(128, 128, 128, 0.18);\n  font-size: 11px;\n  color: #8b93a0;\n}\n#liq-overlay .liq-prov { font: 11px ui-monospace, monospace; }\n#liq-overlay .liq-prov b { color: #b45309; font-weight: 600; }\n#liq-overlay .liq-prov[data-backend=\"live\"] b { color: #15803d; }\n#liq-overlay .liq-empty { padding: 18px; color: #9aa0aa; }\n";
    document.head.appendChild(s);
  }
  window.__LIQ_REGISTRY__ = {"provenance":{"source":"prism-mock","spec_sha":"acd092fc90b40f29924588c493a45b279939f3d0","backend":"none"},"generatedFrom":"spec/solidus-api.oas.yml","tagCount":33,"commandCount":38,"commands":[{"id":"nav:address-books","kind":"nav","tag":"Address books","title":"Address books","keywords":["address-books","address","books"],"endpoint":{"method":"GET","path":"/users/{user_id}/address_book"},"opCount":3},{"id":"nav:addresses","kind":"nav","tag":"Addresses","title":"Addresses","keywords":["addresses","addresses"],"endpoint":{"method":"GET","path":"/checkouts/{checkout_id}/addresses/{id}"},"opCount":4},{"id":"nav:checkouts","kind":"nav","tag":"Checkouts","title":"Checkouts","keywords":["checkouts","checkouts"],"endpoint":null,"opCount":4},{"id":"nav:classifications","kind":"nav","tag":"Classifications","title":"Classifications","keywords":["classifications","classifications"],"endpoint":null,"opCount":1},{"id":"nav:configuration","kind":"nav","tag":"Configuration","title":"Configuration","keywords":["configuration","configuration"],"endpoint":{"method":"GET","path":"/config"},"opCount":2},{"id":"nav:countries","kind":"nav","tag":"Countries","title":"Countries","keywords":["countries","countries"],"endpoint":{"method":"GET","path":"/countries"},"opCount":2},{"id":"nav:coupon-codes","kind":"nav","tag":"Coupon codes","title":"Coupon codes","keywords":["coupon-codes","coupon","codes"],"endpoint":null,"opCount":2},{"id":"nav:credit-cards","kind":"nav","tag":"Credit cards","title":"Credit cards","keywords":["credit-cards","credit","cards"],"endpoint":{"method":"GET","path":"/users/{user_id}/credit_cards"},"opCount":2},{"id":"nav:customer-returns","kind":"nav","tag":"Customer returns","title":"Customer returns","keywords":["customer-returns","customer","returns"],"endpoint":{"method":"GET","path":"/orders/{order_number}/customer_returns"},"opCount":4},{"id":"lookup:orders","kind":"lookup","tag":"Orders","title":"Find orders","keywords":["orders","find","search","jump","orders"],"endpoint":{"method":"GET","path":"/orders/mine"},"hint":"orders <query>"},{"id":"lookup:payments","kind":"lookup","tag":"Payments","title":"Find payments","keywords":["payments","find","search","jump","payments"],"endpoint":{"method":"GET","path":"/checkouts/{checkout_id}/payments"},"hint":"payments <query>"},{"id":"lookup:products","kind":"lookup","tag":"Products","title":"Find products","keywords":["products","find","search","jump","products"],"endpoint":{"method":"GET","path":"/products"},"hint":"products <query>"},{"id":"lookup:shipments","kind":"lookup","tag":"Shipments","title":"Find shipments","keywords":["shipments","find","search","jump","shipments"],"endpoint":{"method":"GET","path":"/shipments/{shipment_number}/estimated_rates"},"hint":"shipments <query>"},{"id":"lookup:users","kind":"lookup","tag":"Users","title":"Find users","keywords":["users","find","search","jump","users"],"endpoint":{"method":"GET","path":"/users"},"hint":"users <query>"},{"id":"nav:images","kind":"nav","tag":"Images","title":"Images","keywords":["images","images"],"endpoint":{"method":"GET","path":"/products/{product_id}/images"},"opCount":10},{"id":"nav:inventory-units","kind":"nav","tag":"Inventory units","title":"Inventory units","keywords":["inventory-units","inventory","units"],"endpoint":{"method":"GET","path":"/inventory_units/{id}"},"opCount":2},{"id":"nav:line-items","kind":"nav","tag":"Line items","title":"Line items","keywords":["line-items","line","items"],"endpoint":null,"opCount":6},{"id":"nav:option-types","kind":"nav","tag":"Option types","title":"Option types","keywords":["option-types","option","types"],"endpoint":{"method":"GET","path":"/option_types"},"opCount":5},{"id":"nav:option-values","kind":"nav","tag":"Option values","title":"Option values","keywords":["option-values","option","values"],"endpoint":{"method":"GET","path":"/option_values"},"opCount":6},{"id":"nav:orders","kind":"nav","tag":"Orders","title":"Orders","keywords":["orders","orders"],"endpoint":{"method":"GET","path":"/orders/mine"},"opCount":8},{"id":"nav:payments","kind":"nav","tag":"Payments","title":"Payments","keywords":["payments","payments"],"endpoint":{"method":"GET","path":"/checkouts/{checkout_id}/payments"},"opCount":18},{"id":"nav:product-properties","kind":"nav","tag":"Product properties","title":"Product properties","keywords":["product-properties","product","properties"],"endpoint":{"method":"GET","path":"/products/{product_id}/product_properties"},"opCount":5},{"id":"nav:products","kind":"nav","tag":"Products","title":"Products","keywords":["products","products"],"endpoint":{"method":"GET","path":"/products"},"opCount":6},{"id":"nav:promotions","kind":"nav","tag":"Promotions","title":"Promotions","keywords":["promotions","promotions"],"endpoint":{"method":"GET","path":"/promotions/{id}"},"opCount":1},{"id":"nav:properties","kind":"nav","tag":"Properties","title":"Properties","keywords":["properties","properties"],"endpoint":{"method":"GET","path":"/properties"},"opCount":5},{"id":"nav:return-authorizations","kind":"nav","tag":"Return authorizations","title":"Return authorizations","keywords":["return-authorizations","return","authorizations"],"endpoint":{"method":"GET","path":"/checkouts/{checkout_id}/return_authorizations"},"opCount":12},{"id":"nav:shipments","kind":"nav","tag":"Shipments","title":"Shipments","keywords":["shipments","shipments"],"endpoint":{"method":"GET","path":"/shipments/{shipment_number}/estimated_rates"},"opCount":11},{"id":"nav:states","kind":"nav","tag":"States","title":"States","keywords":["states","states"],"endpoint":{"method":"GET","path":"/countries/{country_id}/states"},"opCount":4},{"id":"nav:stock-items","kind":"nav","tag":"Stock items","title":"Stock items","keywords":["stock-items","stock","items"],"endpoint":{"method":"GET","path":"/stock_locations/{stock_location_id}/stock_items"},"opCount":7},{"id":"nav:stock-locations","kind":"nav","tag":"Stock locations","title":"Stock locations","keywords":["stock-locations","stock","locations"],"endpoint":{"method":"GET","path":"/stock_locations"},"opCount":5},{"id":"nav:stock-movements","kind":"nav","tag":"Stock movements","title":"Stock movements","keywords":["stock-movements","stock","movements"],"endpoint":{"method":"GET","path":"/stock_locations/{stock_location_id}/stock_movements"},"opCount":3},{"id":"nav:store-credit-events","kind":"nav","tag":"Store credit events","title":"Store credit events","keywords":["store-credit-events","store","credit","events"],"endpoint":{"method":"GET","path":"/store_credit_events/mine"},"opCount":1},{"id":"nav:stores","kind":"nav","tag":"Stores","title":"Stores","keywords":["stores","stores"],"endpoint":{"method":"GET","path":"/stores"},"opCount":5},{"id":"nav:taxonomies","kind":"nav","tag":"Taxonomies","title":"Taxonomies","keywords":["taxonomies","taxonomies"],"endpoint":{"method":"GET","path":"/taxonomies"},"opCount":5},{"id":"nav:taxons","kind":"nav","tag":"Taxons","title":"Taxons","keywords":["taxons","taxons"],"endpoint":{"method":"GET","path":"/taxonomies/{taxonomy_id}/taxons"},"opCount":6},{"id":"nav:users","kind":"nav","tag":"Users","title":"Users","keywords":["users","users"],"endpoint":{"method":"GET","path":"/users"},"opCount":5},{"id":"nav:variants","kind":"nav","tag":"Variants","title":"Variants","keywords":["variants","variants"],"endpoint":{"method":"GET","path":"/products/{product_id}/variants"},"opCount":6},{"id":"nav:zones","kind":"nav","tag":"Zones","title":"Zones","keywords":["zones","zones"],"endpoint":{"method":"GET","path":"/zones"},"opCount":5}]};
  // Leave baseUrl/bearer unset so SPREE_URL / SPREE_TOKEN (read by the overlay)
  // can supply them; explicit LIQUIDUS_OVERLAY fields still win.
  window.LIQUIDUS_OVERLAY = Object.assign(
    { backend: "live", trigger: { key: "j", meta: true, ctrl: true } },
    window.LIQUIDUS_OVERLAY || {}
  );
})();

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
