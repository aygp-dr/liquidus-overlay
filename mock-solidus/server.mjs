// mock-solidus — a stand-in Solidus admin for testing overlay INSTALL without
// touching any Solidus core. Serves a clean admin page (no overlay baked in)
// plus the contract API at same-origin paths. Bind 0.0.0.0 so it is reachable
// on the LAN (e.g. http://192.168.86.22:3000).
//
// Test flow: open the page in a browser, paste the console loader (it pulls
// overlay.bundled.js from Cloudflare), press Cmd/Ctrl-J. The overlay then calls
// THIS server's same-origin API for lookups.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "0.0.0.0";
const PUBLIC = path.join(here, "public");

const send = (res, code, type, body) => { res.writeHead(code, { "content-type": type }); res.end(body); };

http
  .createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);

    if (urlPath === "/" || urlPath === "/index.html")
      return send(res, 200, "text/html; charset=utf-8", fs.readFileSync(path.join(PUBLIC, "index.html")));
    if (urlPath === "/health") return send(res, 200, "application/json", '{"ok":true,"mock":"solidus"}');
    if (urlPath === "/overlay.bundled.js")
      return send(res, 200, "text/javascript; charset=utf-8", fs.readFileSync(path.join(PUBLIC, "overlay.bundled.js")));

    // everything else is treated as the platform API. Presence-only bearer (F4).
    if (!/^Bearer\s+.+/i.test(req.headers["authorization"] || ""))
      return send(res, 401, "application/json", JSON.stringify({ error: "unauthorized" }));

    // Solidus mounts its single flat API at /api — accept both /products and
    // /api/products so SPREE_URL="/api" behaves like a real Solidus.
    const norm = urlPath.replace(/^\/api(?=\/)/, "");
    const seg = norm.split("/").filter(Boolean)[0] || "";
    const fx = path.join(PUBLIC, "fixtures", `${seg}.json`);
    if (fs.existsSync(fx)) return send(res, 200, "application/json", fs.readFileSync(fx));
    // any other contract resource: graceful empty set, never a 404 that breaks the overlay
    return send(res, 200, "application/json", JSON.stringify({ data: [], meta: { mock: true, resource: seg } }));
  })
  .listen(PORT, HOST, () => {
    console.log(`mock-solidus admin: http://${HOST}:${PORT}/  (LAN: http://192.168.86.22:${PORT}/)`);
    console.log(`no overlay baked in — paste the console loader to install it`);
  });
