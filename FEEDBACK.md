# FEEDBACK.md — liquidus-overlay grading the `liquidus` spec

Build repo: **Live-Solidus admin command overlay** (the spec's own v0 non-goal).
Consumed spec at Solidus OpenAPI SHA `acd092fc90b40f29924588c493a45b279939f3d0`.
This is a requirements-clarity report, not a build diary.

## 1. Ambiguities

- **"slash-command palette" trigger.** The spec (§Explicit non-goals) fixes the
  trigger as `Cmd/Ctrl-J`. Two readings: (a) literally J, or (b) J as a
  placeholder for "a command-palette hotkey." We chose (b) — the trigger is
  **configurable** (`trigger: {key, meta, ctrl}`), defaulting to Cmd/Ctrl-J.
  Reason: **`Cmd-J` collides with Chrome's "show downloads" shortcut.** The
  overlay wins via capture-phase `preventDefault`, but a fixed J is fragile; a
  future spec should say "configurable, default Cmd/Ctrl-J," not mandate J.

- **"exposes the CLI/TUI slash-command palette against the running admin
  session."** Unclear whether the overlay reuses the *SDK/CLI transport* or
  talks to the admin API directly. We read it as **direct same-origin calls**
  (the overlay is injected into the admin page and rides its session), not the
  Go SDK. The spec's boundary diagram routes every consumer through the SDK;
  the overlay is the first consumer that legitimately does not.

## 2. Missing requirements

- **Governance tuple for a raw-API consumer.** §Instrumentation requires every
  "generated response body from a mock, every SDK call, every MCP tool result"
  to carry the tuple. The overlay consumes the **raw platform API**, whose
  responses carry no tuple. Decision: the overlay **self-stamps** provenance
  client-side from its own config + the registry's pinned SHA
  (`source · spec_sha · backend`) and renders it on every panel. A future spec
  should name this fourth carrier ("client-side consumers stamp provenance").

- **Which security scheme the admin overlay uses.** The spec details `api-key`
  (bearer, presence-only) and `order-token`. An admin overlay injected into a
  logged-in session would more naturally ride the **session cookie**, not a
  bearer. We kept the bearer stub for harness parity, but the spec is silent on
  cookie-session auth for an in-admin consumer.

## 3. Contradictions

- **Path surface: spec prose vs. the pinned OAS.** §Provenance states "103 path
  templates … two security schemes … `/api/v2/platform` and `/api/v2/storefront`"
  (fixtures F1/F4 use those prefixes). The **vendored OAS at the pinned SHA has
  25 bare path templates, no `servers` block, and no `platform`/`storefront`
  prefix** (`/products`, `/orders/mine`, `/users`, …).

  **Root cause — git-confirmed (solidusio/solidus history + a live Solidus 4.7.0
  boot):** the `/api/v2/storefront` + `/api/v2/platform` split is **Spree's**, not
  Solidus's. Solidus forked Spree 2.4 (2015) *before* Spree's JSON:API work and
  never adopted v2 — `api/config/routes.rb` mounts one flat, unversioned
  `namespace :api`; there are zero `api/v2`/`storefront`/`platform` paths or files
  anywhere in the repo, and a real Solidus 4.7.0 instance serves exactly `/api/*`
  (`/api/products`, `/api/orders`, …). The OpenAPI file (first added 2019, Solidus
  2.9) has held **25 paths / 32→33 tags / net-zero schemas / `version:'1.0'`** for
  ~6 years; the only auth change is a cosmetic `apiKey/Authorization` →
  `http/bearer` re-encoding (2023, same wire). The pinned `acd092fc90` is the
  latest commit touching the file.

  **Spec fix (drives v0.1):** delete the "103 path templates" count and the
  `/api/v2/platform`/`/api/v2/storefront` prose from §Provenance; state Solidus's
  single flat unversioned `/api` surface (25 paths, base `/api`). Fixtures F1/F4
  MUST use `/api/products` (not `/api/v2/storefront/...` or `/api/v2/platform/...`).

  **Consumer impact (none structural):** the registry/overlay were built from the
  actual vendored file, so their paths are correct. Against a live Solidus the
  overlay needs only `baseUrl: "/api"` — **no registry regeneration**, because the
  bare OAS paths already equal Solidus's real paths minus the `/api` mount prefix.

## 4. Refutation firings

- **§Explicit non-goals — "the overlay requires a live Solidus instance … there
  is no running Solidus to test against, therefore the overlay cannot be
  exercised in this regime." → PARTIALLY REFUTED.** The overlay's *command
  surface* needs only the contract; it was fully exercised against the Prism
  mock and same-origin preview fixtures (registry builds, F4 401→200,
  lookups return rows). The premise conflates two things: **command-registry
  derivation (needs only the spec)** and **record data (needs any backend)**.
  The overlay is buildable and testable in this regime — the non-goal's
  *mechanical reason* does not hold.

- **F3 statelessness → the overlay's core value is NOT mock-testable.** "Jump to
  order R123456789" cannot be validated against Prism: it is stateless, so a
  lookup returns schema-shaped noise, not the requested record. The overlay can
  prove *wire shape* on the mock but its actual promise — resolve a specific
  record — **requires a live instance**. So unlike the CLI/TUI/MCP (which the
  mock fixtures suffice to grade), the overlay build has an acceptance step the
  mock **cannot** cover. This is the real, narrower version of the non-goal:
  not "can't be built," but "can't be *accepted* without a live backend."

## 5. Non-issues

- **Tag → command derivation translated cleanly.** 33 tags → 38 commands (33
  nav + 5 lookup) with zero hand-curation of the taxonomy — exactly the
  "translation is mechanical" claim (§CLI, anti-goals). The registry builder is
  ~90 lines and the only hand-picked input is the 5-tag *lookup* set (a choice
  of interaction verbs, not taxonomy).
- **Governance-tuple-on-every-panel** was a clean invariant to honor once
  reframed as client-side self-stamping.
- **Same-origin architecture** ("enable the api spec itself, no mock for the
  overlay") removed CORS and the statelessness problem in one move — the
  overlay against a real admin is simpler than against the mock.
