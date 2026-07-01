// Serves the staged overlay assets (../dist) with permissive CORS + short cache,
// so the file can be loaded cross-origin from any Solidus admin page.
//
// The overlay itself talks to the *admin page's* own same-origin API for record
// lookups; only the script asset is cross-origin, which is why CORS is enough
// and no token or backend proxy lives here.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/") url.pathname = "/overlay.bundled.js";

    const res = await env.ASSETS.fetch(new Request(url, request));
    const headers = new Headers(res.headers);
    headers.set("Access-Control-Allow-Origin", "*");
    headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
    headers.set("Cache-Control", "public, max-age=300");
    // versioned by the pinned spec SHA so caches bust when the contract moves
    headers.set("X-Liquidus-Overlay", "bundled");
    return new Response(res.body, { status: res.status, headers });
  },
};
