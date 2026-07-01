// server.mjs — zero-dependency same-origin harness for the overlay.
//
// Serves three things on one origin, exactly like a real Solidus admin would:
//   1. the fake solidus_admin shell            (public/index.html)
//   2. the overlay assets via <script>/<link>  (../overlay/*)
//   3. preview data at the contract's own paths (public/fixtures/*.json)
//
// (3) is the ONLY stand-in. In a real deployment the overlay hits the live
// Solidus API at the same origin — no mock server, per design. The fixtures
// exist so the UI renders on a machine where no Solidus boots.
//
// The set of "API paths" is NOT hardcoded: it is derived from registry.json,
// which is itself derived from the pinned OpenAPI spec. Spec in, routes out.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 5173;
const PUBLIC = path.join(here, "public");
const OVERLAY = path.join(here, "..", "overlay");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};
const send = (res, code, type, body) => {
  res.writeHead(code, { "content-type": type });
  res.end(body);
};

// Derive the API root segments from the spec-built registry (e.g. "products",
// "orders", "users"). Anything whose first path segment is in this set is an
// API call; everything else is a static asset.
let apiRoots = new Set();
try {
  const reg = JSON.parse(fs.readFileSync(path.join(PUBLIC, "registry.json"), "utf8"));
  for (const c of reg.commands || []) {
    const seg = (c.endpoint?.path || "").split("/").filter(Boolean)[0];
    if (seg) apiRoots.add(seg);
  }
} catch (e) {
  console.warn("registry.json not built yet — run `npm run registry` first");
}

http
  .createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (urlPath === "/health") return send(res, 200, MIME[".json"], '{"ok":true}');

    const seg = urlPath.split("/").filter(Boolean)[0];
    if (apiRoots.has(seg)) {
      // presence-only bearer check, mirroring the contract (F4)
      if (!/^Bearer\s+.+/i.test(req.headers["authorization"] || "")) {
        return send(res, 401, MIME[".json"], JSON.stringify({ error: "unauthorized" }));
      }
      const fx = path.join(PUBLIC, "fixtures", `${seg}.json`);
      if (fs.existsSync(fx)) return send(res, 200, MIME[".json"], fs.readFileSync(fx));
      return send(res, 200, MIME[".json"], JSON.stringify({ data: [], meta: { preview: true } }));
    }

    // static: overlay assets, then public/
    let file;
    if (urlPath.startsWith("/overlay/")) file = path.join(OVERLAY, urlPath.slice("/overlay/".length));
    else file = path.join(PUBLIC, urlPath === "/" ? "index.html" : urlPath.replace(/^\//, ""));
    if (!file.startsWith(PUBLIC) && !file.startsWith(OVERLAY)) return send(res, 403, "text/plain", "forbidden");
    fs.readFile(file, (err, buf) => {
      if (err) return send(res, 404, "text/plain", "not found: " + urlPath);
      send(res, 200, MIME[path.extname(file)] || "application/octet-stream", buf);
    });
  })
  .listen(PORT, "0.0.0.0", () => {
    console.log(`liquidus-overlay harness: http://localhost:${PORT}/  (open, press Cmd/Ctrl-J)`);
    console.log(`spec-derived API roots: ${[...apiRoots].join(", ")}`);
  });
