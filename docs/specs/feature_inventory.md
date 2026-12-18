# Aegion Master Feature Inventory

## Phase 1: The Foundation (Months 1-3)
*Goal: Governance, Memory, Identity, and Basic AI Reasoning.*

| Feature | Description | Component |
|---------|-------------|-----------|
| **User/Team Identity** | Workspace-bound identity, role badges (Admin/Architect), role-gated commands. | Backend (Auth) |
| **Session Lifecycle** | Start/End commands, session timer, auto-close on inactivity. | Backend + VS Code |
| **Session Privacy** | Ephemeral extension state, auto-purge raw chat on close. | VS Code (Context) |
| **Reasoning Phase** | Structured problem framing (Assumptions, Constraints, Boundaries) before code. *(Moltbook)* | VS Code (Session) |
| **Exploration Labels** | UI badges: 🧠 Exploration, 🏗️ Proposed, 🏛️ Governed. *(Moltbook)* | VS Code (UI) |
| **Child AI Council** | Chat participant with multi-model router & fallback policy. | Backend (LangGraph) |
| **Agent Authority Matrix** | Explicit allowed/forbidden actions per agent (Child/Parent/Sentinel). *(OpenClaw)* | Backend (Council) |
| **Evidence Tagging** | Execution results tagged: ✅ Supporting, ❌ Contradictory, ⚪ Inconclusive. *(OpenClaw)* | Backend (Praxis) |
| **Session Artifact** | Auto-gen immutable artifact from diff + rationale + alternatives. | Backend (Chronos) |
| **Tier Classification** | Deterministic rule engine (Blast Radius, Reversibility, Invariants). | Backend (Archon) |
| **Tier Approvals** | Approval inbox, explicit sign-off, audit stamps. | VS Code (UI) |
| **ADR Management** | Generator, Supersede command, Lineage links to commits. | Backend (Chronos) |
| **Chronos Memory** | Tree view, Timeline, Query command (Why/When). | VS Code (UI) |
| **Context Injection** | Inject top-ranked approved decisions & relevant files on start. | VS Code (LSP) |
| **Context-Aware Completion**| Inline suggestions constrained by architecture rules. | VS Code (Ghost Text) |
| **Tiered Apply** | Commands: Apply T0, Apply+Review T1, Propose T2. | VS Code (Commands) |
| **Diff-First UX** | Always return patch previews; never silent edits. | VS Code (UI) |
| **Reasoning Queries** | Command palette: "Why decision X?", "State at date Y?". | VS Code (Commands) |
| **Cognitive Safety** | Mandatory confidence labels, explicit "I don't know". | Backend (AI) |
| **Supersession Model** | Decisions never edited, only superseded with lineage. *(MemGPT)* | Backend (Chronos) |
| **Behavior-Derived ADRs** | ADRs auto-generated from session artifacts + evidence. | Backend (Chronos) |
| **Visibility Labels** | UI badges: 🤖 AI Suggestion, ✋ Human, 🏛️ Approved. | VS Code (UI) |
| **Governance Cockpit** | Dashboard views for pending decisions/active sessions. | VS Code (Webview) |
| **Freeze Mode** | One-click read-only governance lock for incidents. | Backend (Archon) |

## Phase 2: Collaborative Intelligence (Months 4-6)
*Goal: Real-Time Shared Reasoning & Advanced Ops.*

| Feature | Description | Component |
|---------|-------------|-----------|
| **Sorting Council** | Background job scoring artifacts & creating proposals. | Backend (Worker) |
| **Collaboration** | Live Share-aware ownership & attribution. | VS Code + Backend |
| **Governed CRDTs** | Shared editing where governance remains owner-approved. | VS Code (Yjs) |
| **Decision Pipelines** | Hypothesis -> Experiment -> Eval -> Decision flow. | Backend (Nexus) |
| **War Room** | Structured architecture debate thread tied to scope. | VS Code (Nexus) |
| **Git Integration** | Deep integration (branch context, PR links). | VS Code (SCM) |

## Phase 3: Causality & Execution (Months 7-9)
*Goal: Evidence, Provenance, and Trust.*

| Feature | Description | Component |
|---------|-------------|-----------|
| **Sandboxed Execution** | Execution profiles via tasks/containers. | Backend (Praxis) |
| **Evidence-Only Execution**| Block promotion without attached logs/metrics. | Backend (Archon) |
| **EDG** | Execution Dependency Graph (Stale detection). | Backend (Praxis) |
| **Evidence Snapshots** | Content-addressed input/output hashes. | Backend (Chronos) |

## Phase 4: Advanced Epistemics (Months 10-12)
*Goal: Deep Knowledge & Prediction.*

| Feature | Description | Component |
|---------|-------------|-----------|
| **Sentinel Monitoring** | Drift/invariant diagnostics in Problems panel. | VS Code (Diagnostics) |
| **Health Metrics** | Module-level risk index with sparklines. | VS Code (Explorer) |
| **Risk Heatmap** | File/module heatmap colored by drift + severity. | VS Code (Webview) |
| **Time Travel** | Historical session reconstruction & replay. | VS Code (Chronos) |
| **Living ADR Graph** | Webview for active/superseded decision chains. | VS Code (Webview) |
| **Time-Aware Health** | Drift detection over time, health trends tied to decisions. | Sentinel |

