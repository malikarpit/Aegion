<div align="center">

# Aegion — Multi-Agent AI Governance & Routing Control Plane

**Governed multi-agent AI council (`FastAPI + LangGraph`), cost-aware FrugalGPT model routing, Archon T0–T3 constitutional policy gates, Next.js 16 observability cockpit, and VS Code IDE governance companion backed by PostgreSQL (`pgvector`) Thought-Commit memory.**

[![Backend CI](https://github.com/malikarpit/Aegion/actions/workflows/backend-ci.yml/badge.svg)](https://github.com/malikarpit/Aegion/actions/workflows/backend-ci.yml)
[![Frontend CI](https://github.com/malikarpit/Aegion/actions/workflows/frontend-ci.yml/badge.svg)](https://github.com/malikarpit/Aegion/actions/workflows/frontend-ci.yml)
[![Extension CI](https://github.com/malikarpit/Aegion/actions/workflows/extension-ci.yml/badge.svg)](https://github.com/malikarpit/Aegion/actions/workflows/extension-ci.yml)
[![Security Pipeline](https://github.com/malikarpit/Aegion/actions/workflows/security.yml/badge.svg)](https://github.com/malikarpit/Aegion/actions/workflows/security.yml)
[![Interactive Showcase](https://github.com/malikarpit/Aegion/actions/workflows/pages.yml/badge.svg)](https://malikarpit.github.io/Aegion/)
[![Release](https://img.shields.io/github/v/release/malikarpit/Aegion?include_prereleases&color=818cf8)](https://github.com/malikarpit/Aegion/releases/tag/v0.5.0-beta)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

<br />

**[Interactive Governance &amp; Routing Lab](https://malikarpit.github.io/Aegion/)** &nbsp;&bull;&nbsp; **[Architecture](#system-architecture)** &nbsp;&bull;&nbsp; **[Subsystem Maturity](#subsystem-maturity--verification)** &nbsp;&bull;&nbsp; **[Quick Start](#getting-started)** &nbsp;&bull;&nbsp; **[Documentation](#documentation)** &nbsp;&bull;&nbsp; **[Security](SECURITY.md)**

</div>

---

## Why Aegion?

AI coding assistants generate diffs rapidly, but architectural decisions, security invariants, and token costs often evaporate after a chat ends. **Aegion** embeds governance and cost optimization directly into the developer workflow across three integrated layers:

1. **Zero-Drift Constitutional Governance (Archon T0–T3):** Enforces repository invariants (`constitution`, `invariant_engine`, `sentinel` guardrails) and routes risky changes through multi-tier approval gates before execution.
2. **FrugalGPT Cost-Aware Model Routing:** Routes routine tasks to fast, low-cost models while escalating complex architectural or security proposals to frontier models—with token budgets, circuit breakers, and multi-provider fallback.
3. **Thought-Commit Architectural Memory:** Connects code proposals, debate rationale, and ADR provenance inside PostgreSQL (`pgvector`) + Redis semantic caching.
4. **Sandboxed Tool Execution & DLP Hardening:** Enforces workspace path isolation, network egress policies, secret redaction, and Merkle-linked audit logs.

---

## System Architecture

![Aegion Governed Multi-Agent AI Control Plane](docs/assets/aegion_architecture.svg)

```mermaid
flowchart LR
    DEV["Developer in VS Code<br/>aegion-vscode"] -->|Save / Proposal / Intent| API["FastAPI Governance API<br/>aegion-backend"]
    WEB["Governance Dashboard<br/>aegion-frontend (Next.js 16)"] -->|SSE Telemetry / Approvals| API

    subgraph BRAIN["Governance & Routing Core"]
        GATE["Archon T0–T3 Policy Gates<br/>Sentinel + Drift Detector"]
        ROUTER["FrugalGPT Model Router<br/>Token Budget + Fallback"]
        COUNCIL["LangGraph AI Council<br/>Architect · Security · QA"]
        GATE --> ROUTER --> COUNCIL
    end

    API --> GATE
    COUNCIL -->|"pgvector + SQL"| PG[("PostgreSQL / Supabase<br/>Thought-Commit Memory")]
    COUNCIL -->|"Semantic Cache"| REDIS[("Redis")]
    API -->|"Metrics & Traces"| OBS["Prometheus + OpenTelemetry"]
```

---

## Subsystem Maturity & Verification

**Version:** `v0.5.0-beta` — Active monorepo packages (`aegion-backend`, `aegion-frontend`, `aegion-vscode`) build cleanly and pass automated verification below. Experimental standalone prototypes (`aegion-extension/`, `aegion-organism/`) remain excluded from the public monorepo.

![Aegion Empirical Subsystem Scorecard](docs/assets/aegion_verification_scorecard.svg)

| Subsystem | Maturity | Stack | Verified Test & Build Evidence | Scope |
| :--- | :---: | :--- | :--- | :--- |
| **[`aegion-backend/`](aegion-backend/)** | **Beta** | FastAPI · LangGraph · Python 3.12 · Postgres/pgvector · Redis | **`1,461` pytest passed** (`10` E2E/Docker skipped) · Bandit SAST `0` HIGH issues | Governance gates, FrugalGPT router, LangGraph council, sandbox policies, OpenTelemetry/Prometheus metrics |
| **[`aegion-frontend/`](aegion-frontend/)** | **Beta** | Next.js 16 · React 19 · Tailwind v4 · Vitest | **`10 / 10` Vitest passed** · **`23 / 23` static routes built** (TypeScript clean) | Governance War Room, ADRs, Cost telemetry, Risk observatory, Thought-Commit graph |
| **[`aegion-vscode/`](aegion-vscode/)** | **Beta** | TypeScript · Webpack · ESLint | **Webpack `1.04 MiB` compiled** · **`0` ESLint errors** | Inline governance diagnostics, Cost/Risk/Timeline tree views, Ghost Text & session recovery |

---

## Getting Started

### Prerequisites
- **Python 3.12+** (backend & pytest suite)
- **Node.js 20+ / 22+** (Next.js dashboard & VS Code extension)
- **Docker & Docker Compose** (optional full-stack container run with Postgres, Redis, Prometheus & Grafana)

### 1. Clone Repository

```bash
git clone https://github.com/malikarpit/Aegion.git
cd Aegion
```

### 2. Backend (`aegion-backend` + Offline Test Suite)

```bash
cd aegion-backend
cp .env.example .env      # Configure API keys for live LLM runs (not needed for unit/contract tests)
python3 -m venv .venv
source .venv/bin/activate # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt

# Run the backend test suite (1,461+ tests offline without external LLM/cloud keys)
ENVIRONMENT=testing pytest tests/ -q

# Start local API server
uvicorn app.main:app --host 0.0.0.0 --port 8080 --reload
```

### 3. Next.js Governance Dashboard (`aegion-frontend`)

```bash
cd aegion-frontend
npm install
npm test                  # 10/10 Vitest unit suite
npm run build             # Next.js 16 production build across 23 routes
npm run dev               # Dashboard on http://localhost:3000
```

### 4. VS Code Companion (`aegion-vscode`)

```bash
cd aegion-vscode
npm install
npm run lint
npm run compile           # Builds out/extension.js via Webpack
```
Press `F5` in VS Code to launch an Extension Development Host window, then run `Aegion: Start Session` from the Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`).

### 5. Docker Compose Stack

```bash
docker compose up --build -d
curl http://localhost:8080/api/v1/health/live
```

---

## Documentation

Core architecture, governance, security, and API specifications live in [`docs/`](docs/):

| Category | Document | Description |
| :--- | :--- | :--- |
| **API & Map** | [`docs/API_REFERENCE.md`](docs/API_REFERENCE.md) | REST & SSE endpoints across sessions, council, memory, cost & governance |
| **System Map** | [`docs/SYSTEM_MAP.md`](docs/SYSTEM_MAP.md) | Component inventory and cross-service interaction map |
| **Runtime Flow** | [`docs/architecture/runtime-flow.md`](docs/architecture/runtime-flow.md) | Request lifecycle through gates, FrugalGPT router & execution sandbox |
| **Governance** | [`docs/governance/governance_protocols.md`](docs/governance/governance_protocols.md) | Archon T0–T3 decision tiers and constitutional policy enforcement |
| **Threat Model** | [`docs/security/threat-model.md`](docs/security/threat-model.md) | Trust boundaries, workspace isolation, DLP redaction & sandbox controls |
| **Latency Budget** | [`docs/specs/LATENCY_BUDGET.md`](docs/specs/LATENCY_BUDGET.md) | Target latency SLOs across routing, memory lookup & council debate |

---

## Security, Contributing & License

- **Policies:** See [`SECURITY.md`](SECURITY.md), [`CONTRIBUTING.md`](CONTRIBUTING.md), [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md), and [`SUPPORT.md`](SUPPORT.md).
- **License:** Released under the [MIT License](LICENSE).
