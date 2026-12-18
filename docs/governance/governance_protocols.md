# Aegion Governance & Agent Protocols

## 1. Governance Doctrines

### Core Rules
- **AI is Advisory**: Agents analyze/suggest but *never* decide. Only Archon/Humans have authority.
- **Human-in-the-Loop**: Mandatory for Tier 2/3. No silent approvals.
- **Auditability**: Tamper-resistant logs. "Who decided what, when, and why."
- **Centralized Control**: Only **Archon** can promote memory or finalize decisions.

### Tiered Decision System
| Tier | Impact | Approval | Reversibility |
|------|--------|----------|---------------|
| **Tier 1** | Local / Low Risk | User + AI Council | Fully Reversible |
| **Tier 2** | Cross-Module | Team Lead | Justification Required |
| **Tier 3** | Architectural | Architect / Exec | Immutable (Supersede only) |

### Design Principles
- **Separation of Concerns**: Each layer owns *exactly one* responsibility.
- **Fault Isolation**: Sandboxed execution. Session crashes ≠ System failure.
- **Governed Intelligence**: No hidden autonomy. No secret fixes.
- **Time-Aware Memory**: Immutable, versioned, append-only.

---

## 2. Agent Behavior Protocols

### Child AI Council (Session)
- **Scope**: Active session only. Private.
- **Authority**: Suggest code/design. Read context.
- **Constraints**: CANNOT commit to memory. CANNOT execute irreversible actions.
- **Protocol**: Raw logs discarded at session end. Escalates if out of scope.

### Sorting & Distillation Council
- **Scope**: Post-session analysis.
- **Role**: Extract insights. Generate **Promotion Proposals**.
- **Constraints**: CANNOT approve/reject. Only prepares evidence for Archon.

### Parent AI Council (System)
- **Scope**: Cross-project / System-wide.
- **Role**: Advise on Tier 2/3 decisions. Debate with Archon/Humans.
- **Constraints**: Advisory only. Cannot override human authority.

### Sentinel Agents (Observer)
- **Role**: Continuous health/security monitoring. Risk detection.
- **Constraints**: Output *signals* only. No decision authority.
- **Escalation**: Issues alerts to Archon for immediate action (e.g., kill container).

### Guardian Agents (Analysis)
- **Role**: On-demand risk/reversibility analysis.
- **Constraints**: Analytical only. Report findings to Archon.
