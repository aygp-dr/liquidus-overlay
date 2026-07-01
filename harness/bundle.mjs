// bundle.mjs — produce a single self-contained, paste-able overlay.
//
// Output: dist/overlay.bundled.js. Drop it into any Solidus admin's dev console,
// or host it (Cloudflare) and inject <script src=…> after <body>. It carries its
// own CSS and an EMBEDDED spec-derived registry, so it needs no same-origin
// assets — only the host page's live API for record lookups.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

const css = read("overlay/overlay.css");
const js = read("overlay/overlay.js");
const registry = JSON.parse(read("harness/public/registry.json"));
const sha = registry.provenance?.spec_sha || "unknown";

const prelude = `/* liquidus-overlay bundle — spec ${sha.slice(0, 10)} — self-contained.
 * Paste into a Solidus admin console, or host and inject via <script>.
 * Config: set window.LIQUIDUS_OVERLAY BEFORE this script to override
 *   { baseUrl, bearer, backend, trigger:{key,meta,ctrl} }.
 */
(function () {
  if (!document.getElementById("liq-overlay-style")) {
    var s = document.createElement("style");
    s.id = "liq-overlay-style";
    s.textContent = ${JSON.stringify(css)};
    document.head.appendChild(s);
  }
  window.__LIQ_REGISTRY__ = ${JSON.stringify(registry)};
  // Leave baseUrl/bearer unset so SPREE_URL / SPREE_TOKEN (read by the overlay)
  // can supply them; explicit LIQUIDUS_OVERLAY fields still win.
  window.LIQUIDUS_OVERLAY = Object.assign(
    { backend: "live", trigger: { key: "j", meta: true, ctrl: true } },
    window.LIQUIDUS_OVERLAY || {}
  );
})();
`;

const bundled = prelude + "\n" + js;
const dist = path.join(root, "dist");
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, "overlay.bundled.js"), bundled);
// stage raw assets too, so a host can serve them individually if preferred
fs.writeFileSync(path.join(dist, "overlay.js"), js);
fs.writeFileSync(path.join(dist, "overlay.css"), css);
fs.writeFileSync(path.join(dist, "registry.json"), JSON.stringify(registry, null, 2));
// also stage the bundle INTO the marketing site so the deployed origin serves
// it at /overlay.bundled.js — one deploy hosts both the page and the overlay.
fs.writeFileSync(path.join(root, "site", "overlay.bundled.js"), bundled);

const kb = (fs.statSync(path.join(dist, "overlay.bundled.js")).size / 1024).toFixed(1);
console.log(`dist/overlay.bundled.js: ${kb} kB, registry ${registry.commandCount} commands @ ${sha.slice(0, 10)}`);
