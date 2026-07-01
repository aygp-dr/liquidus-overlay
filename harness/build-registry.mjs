// build-registry.mjs
// Derive the command registry MECHANICALLY from the pinned OpenAPI contract.
// Anti-goal (CLAUDE.md): do NOT hand-curate a taxonomy — the spec's tags ARE the
// taxonomy. This script is the whole "translation is mechanical" claim, executed.
//
// Output: public/registry.json — consumed by overlay.js at runtime. The overlay
// itself ships zero knowledge of Solidus resources; everything comes from here.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const here = path.dirname(fileURLToPath(import.meta.url));
const specPath = path.join(here, "..", "spec", "solidus-api.oas.yml");
const shaPath = path.join(here, "..", "spec", "SPEC_SHA");
const outPath = path.join(here, "public", "registry.json");

const specSha = fs.readFileSync(shaPath, "utf8").trim();
const oas = yaml.load(fs.readFileSync(specPath, "utf8"));

// Resources we treat as record-lookup targets (dynamic commands). Chosen because
// they are the daily support/ops nouns; everything else is nav-only. This is the
// ONLY hand-picked list, and it picks *verbs of interaction*, not the taxonomy.
const LOOKUP_TAGS = new Set(["Products", "Orders", "Users", "Shipments", "Payments"]);

const HTTP = ["get", "put", "post", "delete", "patch", "options", "head"];

// tag name -> { operations: [...] }
const byTag = new Map();
for (const t of oas.tags ?? []) byTag.set(t.name, { name: t.name, description: t.description ?? "", operations: [] });

for (const [tmpl, item] of Object.entries(oas.paths ?? {})) {
  for (const method of HTTP) {
    const op = item[method];
    if (!op) continue;
    for (const tag of op.tags ?? []) {
      if (!byTag.has(tag)) byTag.set(tag, { name: tag, description: "", operations: [] });
      byTag.get(tag).operations.push({
        method: method.toUpperCase(),
        path: tmpl,
        operationId: op.operationId ?? `${method}:${tmpl}`,
        summary: op.summary ?? "",
        readOnly: method === "get",
      });
    }
  }
}

// slug helper: "Stock locations" -> "stock-locations"
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// Pick the canonical LIST GET op for a tag (collection read), for lookup commands.
function listOp(entry) {
  const gets = entry.operations.filter((o) => o.readOnly);
  // heuristic: a collection endpoint has no trailing {id}/{token} path param.
  return (
    gets.find((o) => !/\{[^}]+\}\s*$/.test(o.path)) ??
    gets[0] ??
    null
  );
}

const commands = [];
for (const entry of byTag.values()) {
  const s = slug(entry.name);
  const list = listOp(entry);
  // NAV command — present for every tag, mechanically. In a real admin this
  // routes to the resource index; in the harness it runs the list query.
  commands.push({
    id: `nav:${s}`,
    kind: "nav",
    tag: entry.name,
    title: entry.name,
    keywords: [s, ...s.split("-")],
    endpoint: list ? { method: list.method, path: list.path } : null,
    opCount: entry.operations.length,
  });
  // LOOKUP command — only for the hand-picked interaction nouns.
  if (LOOKUP_TAGS.has(entry.name) && list) {
    commands.push({
      id: `lookup:${s}`,
      kind: "lookup",
      tag: entry.name,
      title: `Find ${entry.name.toLowerCase()}`,
      keywords: [s, "find", "search", "jump", ...s.split("-")],
      endpoint: { method: list.method, path: list.path },
      hint: `${s} <query>`,
    });
  }
}

const registry = {
  provenance: { source: "prism-mock", spec_sha: specSha, backend: "none" },
  generatedFrom: "spec/solidus-api.oas.yml",
  tagCount: byTag.size,
  commandCount: commands.length,
  commands: commands.sort((a, b) => a.title.localeCompare(b.title)),
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(registry, null, 2));
console.log(
  `registry.json: ${byTag.size} tags -> ${commands.length} commands (${
    commands.filter((c) => c.kind === "lookup").length
  } lookup) @ ${specSha.slice(0, 10)}`
);
