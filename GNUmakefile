# liquidus-overlay — build/run targets for the admin command overlay.
# The overlay is pure third-party JS. Its command registry is derived
# MECHANICALLY from the pinned OpenAPI spec (spec/solidus-api.oas.yml);
# data comes from the live Solidus API (preview fixtures / Prism mock here).

SHELL      := /bin/bash
HARNESS    := harness
SPEC       := spec/solidus-api.oas.yml
SPEC_SHA   := $(shell cat spec/SPEC_SHA 2>/dev/null)
DIST       := dist
PORT         ?= 5173
MOCK_PORT    ?= 4010
SOLIDUS_PORT ?= 3000

.DEFAULT_GOAL := help

.PHONY: help
help: ## Show this help
	@echo "liquidus-overlay — spec SHA $(SPEC_SHA)"
	@grep -hE '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) \
	  | awk 'BEGIN{FS=":.*?## "}{printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}'

.PHONY: install
install: ## Install harness dev deps (js-yaml)
	cd $(HARNESS) && npm install --no-audit --no-fund

.PHONY: registry
registry: ## Rebuild registry.json from the pinned spec (33 tags -> commands)
	cd $(HARNESS) && npm run registry

.PHONY: serve
serve: registry ## Serve the fake solidus_admin shell + overlay (same-origin preview)
	@echo "open http://localhost:$(PORT)/ and press Cmd/Ctrl-J"
	cd $(HARNESS) && PORT=$(PORT) node server.mjs

.PHONY: mock
mock: ## Run the Prism contract-mock on :$(MOCK_PORT) (optional, contract-true data)
	npx --yes @stoplight/prism-cli@5 mock --port $(MOCK_PORT) --cors --dynamic $(SPEC)

.PHONY: mock-solidus
mock-solidus: ## Run the mock Solidus admin, LAN-reachable, for testing the install
	@echo "open http://192.168.86.22:$(SOLIDUS_PORT)/ and paste the console loader"
	PORT=$(SOLIDUS_PORT) HOST=0.0.0.0 node mock-solidus/server.mjs

.PHONY: bundle
bundle: registry ## Build the paste-able self-contained overlay ($(DIST)/overlay.bundled.js)
	node $(HARNESS)/bundle.mjs
	@echo "-> $(DIST)/overlay.bundled.js  (paste into an admin console, or host it)"

.PHONY: verify
verify: ## Smoke-test a running harness (expects `make serve` in another shell)
	@set -e; B="Authorization: Bearer liquidus-dev-stub"; \
	curl -fsS http://localhost:$(PORT)/health >/dev/null && echo "health OK"; \
	test $$(curl -s -o /dev/null -w '%{http_code}' http://localhost:$(PORT)/products) = 401 \
	  && echo "F4 no-bearer -> 401 OK"; \
	test $$(curl -s -H "$$B" http://localhost:$(PORT)/products | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>process.stdout.write(String(JSON.parse(d).data.length)))") -ge 1 \
	  && echo "lookup /products returns rows OK"

.PHONY: site
site: ## Preview the marketing page locally (http://localhost:8080)
	cd site && python3 -m http.server 8080

.PHONY: site-deploy
site-deploy: ## Deploy the marketing page to Cloudflare Pages (PUBLISHES)
	npx --yes wrangler pages deploy site --project-name liquidus-overlay-site

.PHONY: cf-dev
cf-dev: bundle ## Serve the overlay from a local Cloudflare Worker (wrangler dev)
	cd cloudflare && npx --yes wrangler dev

.PHONY: cf-deploy
cf-deploy: bundle ## Deploy the overlay Worker to Cloudflare (PUBLISHES — needs `wrangler login`)
	@echo "This publishes to Cloudflare. Ctrl-C to abort."; sleep 2
	cd cloudflare && npx --yes wrangler deploy

.PHONY: clean
clean: ## Remove build artifacts
	rm -rf $(DIST) $(HARNESS)/public/registry.json $(HARNESS)/node_modules
