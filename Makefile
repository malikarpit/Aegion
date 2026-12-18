.PHONY: bootstrap test smoke dev lint clean help start-all stop-all status dev-organism dev-frontend dev-all

# ─── Phase 91: One-Command Local Bootstrap ───

help: ## Show available targets
	@echo "Aegion Development Commands:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}'

bootstrap: ## Full setup: venv, deps, Supabase, migrations, smoke
	@./scripts/bootstrap.sh

test: ## Run full backend test suite
	cd aegion-backend && .venv/bin/python -m pytest tests/ -x -q --tb=short

smoke: ## Quick config + import validation (<10s)
	@echo "→ Smoke testing backend config..."
	cd aegion-backend && .venv/bin/python -c \
		"from app.core.config import settings; print('✅ Config loaded:', settings.APP_NAME)"
	@echo "→ Smoke testing core imports..."
	cd aegion-backend && .venv/bin/python -c \
		"from app.services.graph_provider import get_shared_graph; print('✅ Graph provider OK')"
	cd aegion-backend && .venv/bin/python -c \
		"from app.services.session_manager import get_session_manager; print('✅ Session manager OK')"
	cd aegion-backend && .venv/bin/python -c \
		"from app.adapters.postgres.council_store import PostgresCouncilStore; print('✅ Council store OK')"
	@echo "✅ All smoke tests passed"

dev: ## Start Supabase + backend dev server
	@echo "→ Starting Supabase..."
	supabase start || true
	@echo "→ Starting backend..."
	cd aegion-backend && .venv/bin/uvicorn app.main:app --reload --port 8000

dev-frontend: ## Start Next.js dashboard on :3000
	cd aegion-frontend && npm run dev

dev-organism: ## Start 3D organism frontend on :3001
	cd aegion-organism && npm run dev -- --port 3001

dev-all: ## Start backend + both frontends (old: backend + dashboard only)
	@$(MAKE) dev &
	@sleep 3
	@$(MAKE) dev-frontend &
	@sleep 2
	@$(MAKE) dev-organism

start-all: ## Launch all 5 components (backend + both frontends + instructions for extensions)
	@./start-aegion.sh

stop-all: ## Stop all running Aegion components
	@./start-aegion.sh --stop

status: ## Show status of all Aegion components
	@./start-aegion.sh --status

lint: ## Lint backend + frontend + extension
	cd aegion-backend && .venv/bin/python -m ruff check . || true
	cd aegion-frontend && npm run lint || true
	cd aegion-vscode && npm run compile || true

clean: ## Remove caches and build artifacts
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .next -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name node_modules -not -path "./.venv/*" -exec echo "Skipping {}" \; 2>/dev/null || true
	@echo "✅ Cleaned caches"

benchmark: ## Run SWE-bench Lite subset (Phase 110)
	cd aegion-backend && .venv/bin/python scripts/swe_bench_runner.py --subset 30
