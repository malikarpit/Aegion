# Aegion Dashboard Specification: The Governance Cockpit

## Visual Philosophy
**Authority, Calm, Observability.**
- Not a SaaS dashboard. Not an IDE clone.
- A **control room** for architectural intelligence.
- Mental Model: "This system watches, remembers, and decides carefully."

## Core Screens

### 1. System Overview (Landing)
- **Status Report, not Summary**
- **Widgets**:
  - Active Sessions (Live)
  - Pending Decisions (Tier-wise)
  - Architectural Health Index (Sentinel)
  - Memory Growth Timeline
  - **Recent Governance Events** (append-only feed)
- **Controls**: "Freeze System" (Read-only mode), Audit-safe Logout.

### 2. Decision Governance Center (Archon UI)
- **The Crown Jewel**
- **Features**:
  - Decision Queue (Filter by Tier/Risk)
  - Approval Workflow (AI → Sentinel → Archon → Human)
  - ADR Viewer (Immutable, Diff-friendly)
  - **Supersession Graph**: Decision A → Superseded by B
  - **Evidence Panel**: Linked Snapshots & Execution Logs
- **UX Rule**: Nothing is editable. Only approved, rejected, or superseded.
- **Color Coding**: T1 (Blue), T2 (Amber), T3 (Red).

### 3. Session Intelligence Explorer (Chronos UI)
- **Store Intent, Not Chat**
- **Features**:
  - Session List (User, Scope, Outcome)
  - Intent Summary & Artifacts
  - **Time-Travel Slider**: "Show project understanding at time T"
  - **Reverse Lookup**: "Why did we decide this?" (Traceability)

### 4. Sentinel Observability Console
- **Clinical & Calm**
- **Features**:
  - Architectural Drift Graphs
  - Invariant Violation History
  - **Risk Heatmap** (Module × Severity) based on Graph Topology
- **Hard Rule**: Sentinel signals *problems*, never suggests *actions*.

### 5. AI Councils Visibility
- **Transparency, not Raw Logs**
- **Badges**: "AI-Proposed", "Human-Approved", "Governed"
- **Visibility**: Child Council (Session), Parent Council (Proposal influence).

## Production-Grade UX Features

### Trust & Safety
- **Immutable Badges** on records.
- **Explicit Provenance**: Who, When, Why.
- **Audit-Safe**: No silent failures.

### Failure Handling
- **Chronos Down** → System enters Read-Only mode.
- **AI Down** → Governance remains functional.

## Explicit Non-Goals (Forbidden)
- ❌ Chat-style full screen AI
- ❌ Editable historical decisions
- ❌ Auto-accept AI output
- ❌ Gamification / flashy animations
- ❌ Infinite scroll in governance
