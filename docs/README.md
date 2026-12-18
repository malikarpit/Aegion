# Aegion Documentation Index

> **Aegion** — A Governed Multi-Agent AI Council for Software Development
> Version 0.1.0 | April 2026

---

## Quick Start

| Document | Description |
|----------|-------------|
| [SYSTEM_MAP.md](SYSTEM_MAP.md) | **Start here.** How all 5 components connect, start, and communicate |
| [Architecture Diagram (PDF)](architecture/architecture-diagram.pdf) | Visual system architecture |
| [Runtime Flow](architecture/runtime-flow.md) | Request lifecycle, middleware chain, service architecture |

---

## 📐 Architecture

| Document | Description |
|----------|-------------|
| [Runtime Flow](architecture/runtime-flow.md) | Full request lifecycle — middleware chain, service layer, DI container, deployment |
| [Database Model](architecture/database-model.md) | Polyglot persistence — Neo4j graph schema, node/edge types, transactions |
| [Database Migration](architecture/database-migration.md) | Schema evolution strategy |
| [Graph Scaling](architecture/graph-scaling-strategy.md) | Horizontal scaling plan for the knowledge graph |
| [Phase 1 Structure](architecture/phase_1_structure.md) | Original project structure and layer definitions |
| [Architecture Diagram (PDF)](architecture/architecture-diagram.pdf) | Visual architecture overview |

---

## 🏛️ Governance

| Document | Description |
|----------|-------------|
| [Doctrines](governance/doctrines.md) | 7 foundational doctrines — Hallucination, Memory, Reasoning, Agent Authority, Supersession, ADR, Explainability |
| [Governance Protocols](governance/governance_protocols.md) | Tiered decision system (T1–T3), agent behavior protocols |
| [Resilience Doctrines](governance/resilience_doctrines.md) | Fault tolerance and recovery principles |
| [Safety Doctrines](governance/safety_doctrines.md) | AI safety constraints and guardrails |

---

## 🔒 Security

| Document | Description |
|----------|-------------|
| [Threat Model](security/threat-model.md) | Trust boundaries, threat actors, attack vectors, mitigations |
| [Risk Register](security/risk-register.md) | Active risk tracking with likelihood × impact scoring |
| [Secure SDLC](security/secure-sdlc.md) | Security practices across the development lifecycle |
| [SOC 2 Controls](security/soc2-control-mapping.md) | SOC 2 Type II control mapping |
| [Key Compromise Recovery](security/key-compromise-recovery.md) | Recovery procedures for compromised signing keys |

---

## ⚖️ Legal & Compliance

| Document | Description |
|----------|-------------|
| [Data Residency](legal/data-residency.md) | Data sovereignty and regional storage policies |
| [DPA Template](legal/dpa-template.md) | Data Processing Agreement template |
| [DPIA Template](legal/dpia-template.md) | Data Protection Impact Assessment template |
| [Subprocessors](legal/subprocessors.md) | Third-party subprocessor list |

---

## 📋 Specifications

| Document | Description |
|----------|-------------|
| [SRS (PDF)](specs/aegion-srs.pdf) | Software Requirements Specification — full functional requirements |
| [Feature Inventory](specs/feature_inventory.md) | Master feature list across all 4 phases |
| [Dashboard Spec](specs/dashboard_spec.md) | UI specifications for the web dashboard |
| [Latency Budget](specs/LATENCY_BUDGET.md) | Performance targets and latency budgets per endpoint |
| [Brand Identity](specs/brand_identity.md) | Brand guidelines, naming, visual identity |
| [Strategic Positioning](specs/strategic_positioning.md) | Market positioning and differentiators |
| [Analysis (PDF)](specs/aegion_analysis.pdf) | System analysis document |

---

## 📖 Guides

| Document | Description |
|----------|-------------|
| [System Map](SYSTEM_MAP.md) | How to start, connect, and debug all 5 components |
| [Contributing Guide](guides/CONTRIBUTING.md) | Development setup, code style, branch conventions, testing |
| [Organism 3D Reference](guides/organism-3d-reference.md) | Complete API reference for the 3D cognitive interface — scenes, shaders, uniforms, overlays |
| [API Reference](API_REFERENCE.md) | REST API endpoint catalogue with request/response contracts |

---

## Component READMEs

| Component | README |
|-----------|--------|
| Root | [README.md](../README.md) |
| Backend | [aegion-backend/README.md](../aegion-backend/README.md) |
| Dashboard | [aegion-frontend/README.md](../aegion-frontend/README.md) |
| Sidebar OS | [aegion-extension/README.md](../aegion-extension/README.md) |
| Command Center | [aegion-vscode/README.md](../aegion-vscode/README.md) |
| Organism | [aegion-organism/README.md](../aegion-organism/README.md) |
