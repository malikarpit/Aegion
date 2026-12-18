# Phase 1: The Foundation - Detailed Technical Structure

This document outlines the exact directory structure and module responsibilities for **Phase 1 (Months 1-3)**.

## 1. VS Code Extension (`aegion-vscode`)
**Responsibility**: UI, Context Capture, User Interaction, Local T0 Decisions.

```
aegion-vscode/
├── package.json                 # Manifest & Dependencies
├── src/
│   ├── extension.ts             # Main entry point (activates Sidebar & Commands)
│   │                                # [Impl] assertSessionActive(), assertBackendReachable()
│   ├── config.ts                # Configuration management
│   ├── identity/                # [New] User & Team Identity
│   │   └── IdentityManager.ts   # Role badges & Workspace binding
│   ├── ui/                      # 4-Panel Sidebar (React Webview)
│   │   ├── SidebarProvider.ts   # Webview data provider
│   │   ├── components/          # React Components
│   │   │   ├── Sidebar.tsx      # Main layout
│   │   │   ├── EditorPanel.tsx  # Panel 1: Context/Ghost Text
│   │   │   ├── SessionPanel.tsx # Panel 2: Child Council Chat
│   │   │   ├── DecisionPanel.tsx# Panel 3: Archon Gates (T1/T2)
│   │   │   ├── TimelinePanel.tsx# Panel 4: Chronos History
│   │   │   └── RefusalCard.tsx  # [New] Explains WHY action was blocked
│   ├── context/                 # Context Awareness Engine
│   │   ├── LspClient.ts         # Connects to VS Code LSP
│   │   ├── ContextCollector.ts  # Gathers relevant file snippets
│   │   │                        # [Impl] ContextScore (Recency, Proximity), Token Budget Cap
│   │   ├── DiffManager.ts       # Visualizes T1/T2 proposals
│   │   │                        # [Impl] requiresApproval, decisionTier tags
│   │   └── PrivacyManager.ts    # [New] Auto-purge & Ephemeral state
│   ├── services/                # Backend Communication
│   │   ├── AuthClient.ts        # Firebase Auth (Device Flow)
│   │   ├── AegionApi.ts         # Connects to Cloud Run
│   │   │                        # [Impl] Headers: X-Aegion-Session, X-Aegion-Intent
│   │   └── DegradationManager.ts # [New] Handles Read-Only / Failure states
│   └── commands/                # VS Code Command Palette
│       ├── StartSession.ts
│       ├── ApplyDecision.ts
│       └── LogEvidence.ts
```

## 2. Aegion Backend (`aegion-backend`)
**Responsibility**: Governance, Memory, AI Orchestration, Authority.
**Tech**: Python 3.11+, FastAPI, Firestore, LangGraph (for Agents).

```
aegion-backend/
├── pyproject.toml               # Poetry dependencies
├── Dockerfile                   # Cloud Run container definition
├── app/
│   ├── main.py                  # FastAPI Application Entry
│   ├── core/                    # Core Infrastructure
│   │   ├── config.py            # Envs (GCP_PROJECT, KEYs)
│   │   ├── security.py          # Firebase Token Validation
│   │   │                        # [Impl] AuthorityContext (can_propose, can_approve)
│   │   ├── logging.py           # Structured Logging (Audit-ready)
│   │   ├── time.py              # [New] Monotonic Time Authority
│   │   └── middleware.py        # [New] SessionGuard (SessionToken enforcement)
│   ├── api/                     # API Layer (REST)
│   │   └── v1/
│   │       ├── auth.py          # User management
│   │       ├── sessions.py      # Session lifecycle (Start/End)
│   │       │                    # [Impl] Irreversible CLOSED -> DISTILLED transition
│   │       ├── artifacts.py     # Artifact retrieval
│   │       └── decisions.py     # Governance Gates (Approve/Reject)
│   ├── models/                  # Data Models (Pydantic <-> Firestore)
│   │   ├── user.py
│   │   ├── session.py           # Session + Artifacts
│   │   ├── decision.py          # T1/T2/T3 Definitions
│   │   │                        # [Impl] Fields: scope[], confidence(float), origin(ai|human)
│   │   ├── policy.py            # [New] GovernancePolicy (Thresholds, Rules)
│   │   └── audit.py             # [New] AuditEvent (Actor, Action, Target)
│   ├── contracts/               # [New] Pydantic Data Contracts (Shared)
│   │   ├── intent.py            # DecisionIntent (Impact, Reversibility)
│   │   ├── uncertainty.py       # UncertaintyLevel (Low/Med/High)
│   │   ├── outcome.py           # [New] Result | Abstention (Reason, NextAction)
│   │   └── commands.py          # MemoryWriteCommand (Strict args)
│   ├── services/                # Business Logic Domains
│   │   ├── chronos/             # Memory Engine
│   │   │   ├── graph.py         # Evidence Graph Logic
│   │   │   ├── bootstrap.py     # [New] Cold-Start Phase (Day Zero Architecture)
│   │   │   └── history.py       # Append-only Log
│   │   ├── archon/              # Governance Engine
│   │   │   ├── gates.py         # T1/T2/T3 Enforcement Logic
│   │   │   ├── registry.py      # [New] PolicyRegistry (Versioned Rules)
│   │   │   ├── rules.py         # Static Rules (The Constitution)
│   │   │   │                    # [Impl] Data-driven thresholds (No hardcoded constants)
│   │   │   └── risk_engine.py   # [New] Blast radius & Reversibility calc
│   │   └── council/             # AI Agents
│   │       ├── orchestrator.py  # LangGraph Router
│   │       ├── child_agent.py   # Streaming Creative Agent
│   │       ├── parent_agent.py  # Strict Architectural Agent
│   │       └── safety.py        # [New] Cognitive Safety / Uncertainty labeling
│   │                            # [Impl] Mandatory Output: { claim, uncertainty, blocking }
│   └── utils/
│       └── firestore.py         # Database Client
└── tests/                       # Pytest Suite
    ├── integration/
    ├── unit/
    └── governance/              # [New] Invariant & Forbidden Path Tests
        ├── test_archon_invariants.py
        └── test_chronos_immutability.py
```

## 2.5 Security & Robustness Contracts

### HIGH PRIORITY

**Evidence Gating (Proposal-Scoped)**
```python
# In archon/gates.py
def validate_evidence_for_proposal(proposal: Proposal, evidence_ids: List[str]) -> bool:
    if not evidence_ids:
        raise GovernanceError("Proposal requires at least one evidence link")
    for eid in evidence_ids:
        evidence = get_evidence(eid)
        if evidence.proposal_id != proposal.id:
            raise GovernanceError(f"Evidence {eid} not linked to this proposal")
        if evidence.created_at < proposal.created_at:
            raise GovernanceError(f"Evidence {eid} predates proposal")
    return True
```

**Freeze Mode (Central Guard)**
```python
# In core/middleware.py
MUTATING_PATHS = ["/sessions/start", "/sessions/end", "/decisions/apply", "/decisions/propose"]

async def guard_writable(request: Request) -> bool:
    if PolicyRegistry.get_active().freeze_mode:
        if any(request.url.path.endswith(p) for p in MUTATING_PATHS):
            raise HTTPException(403, "System in FREEZE mode - mutations blocked")
    return True
```

**Re-Approval Guard**
```python
# In archon/gates.py
def approve_proposal(proposal_id: str, approver_id: str) -> Decision:
    proposal = get_proposal(proposal_id)
    if proposal.status != "pending":
        raise GovernanceError(f"Cannot approve: status is {proposal.status}")
    if Decision.exists(proposal_id=proposal_id):
        raise GovernanceError("Decision already exists for this proposal")
    # ... create decision
```

### MEDIUM PRIORITY

**Atomic DB Writes**
```python
# In utils/storage.py
def atomic_write(path: Path, data: bytes) -> None:
    temp_path = path.with_suffix('.tmp')
    temp_path.write_bytes(data)
    temp_path.rename(path)  # Atomic on POSIX
```

**Path Boundary Check**
```typescript
// In context/ContextCollector.ts
function isWithinWorkspace(root: string, fsPath: string): boolean {
    const relative = path.relative(root, fsPath);
    return !relative.startsWith('..') && !path.isAbsolute(relative);
}
```

## 3. Data Schema (Firestore) - Phase 1 MVP

### Collection: `users`
- `uid`: Technical ID
- `email`: User Identity
- `role`: (Admin, Architect, Developer)

### Collection: `sessions`
- `session_id`: UUID
- `owner_id`: Link to User
- `status`: (Active, Closed, Distilled)
- `created_at`: Timestamp
- `context_hash`: Hash of initial context
- `events`: Subcollection of interaction events

### Collection: `decisions`
- `decision_id`: UUID
- `tier`: (T1, T2, T3)
- `title`: Short intent
- `rationale`: Why this was chosen
- `status`: (Proposed, Approved, Rejected, Superseded)
- `evidence_links`: Array of [SnapshotHash, TestResult]
- `approvals`: Array of {user_id, timestamp, tier}
- `risk_score`: (0-100) Calculated by Risk Engine

## 4. Key Workflows (Phase 1)

1.  **Start Session**:
    - VS Code calls `POST /sessions/start`.
    - Backend creates `active` session in Firestore.
    - Extension starts capturing context.
2.  **Child Council Chat**:
    - User types in Sidebar.
    - `POST /council/chat` (Streaming).
    - AI replies with "Suggestion" (Not Decision).
3.  **Propose Decision (T1)**:
    - User clicks "Promote to Decision".
    - Extension sends Diff + Rationale to `POST /decisions/propose`.
    - Archon checks rules (e.g. "Is T1 allowed for this module?").
    - If valid, saved as `Proposed`.
4.  **Audit Approval**:
    - User (or Architect) views Decision Panel.
    - Clicks "Approve".
    - `POST /decisions/appove`.
    - Archon signs with User ID. Status -> `Approved`.
