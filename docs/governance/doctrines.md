# Aegion Doctrines

## 1. Hallucination Governance Doctrine (Epistemic Control)

### Foundational Axiom
**Truth is not generated. Truth is governed.**
Hallucination is an error of *authority*, not intelligence.

### Core Rules
- **Rule H-1: Generation ≠ Truth**: AI output is provisional. Never authoritative by default.
- **Rule H-2: Verification Precedes Authority**: All claims must be verified (evidence, consistency, invariants) before acceptance.
- **Rule H-3: Uncertainty Is a First-Class Signal**: High uncertainty blocks promotion. Low uncertainty allows consideration.
- **Rule H-4: No Self-Correction Autonomy**: AI cannot retry, refine, or debate internally without system governance.
- **Rule H-5: No Silent Success**: Accepted claims must have explicit evidence, lineage, and an approver.

### Control by Layer
- **Praxis**: Drafts only. Exposes uncertainty. Never declares truth.
- **Nexus**: Injects only approved context. Blocks user false premises.
- **Sentinel**: Detects epistemic risk (divergence, context adherence). Signals, never approves.
- **Archon**: Enforces decision gates. Blocks promotion under uncertainty. The *only* layer that decides truth.
- **Chronos**: Stores only governed outcomes. Immune to hallucination.

### Promotion & Abstention
- **"I don't know" > "Probably"**
- Abstention is a valid, safe, and successful architectural outcome.

---

## 2. Memory Persistence Doctrine (Governed Memory)

### Foundational Axiom
**Memory is commitment, not recall.**
Only decisions deserve memory.

### Memory Domains
1. **M-1 Ephemeral Session**: Active thought. Destroyed at session close. (Thinking, not remembering)
2. **M-2 Session Artifact**: Immutable intent/rationale summary. No raw dialogue. (Why, not what)
3. **M-3 Decision Memory (Tiered)**: Authoritative system memory. T1/T2/T3. Written only by Archon.
4. **M-4 Audit & Lineage**: Accountability log. Who/When/Why. Append-only.

### Write Authority
- **Only Archon** issues write commands.
- AI Agents: Suggest, analyze, summarize. **Never persist.**
- Humans: Approve, reject, supersede. **Never bypass Archon.**

### Formatting as Feature
- Aegion *intentionally forgets* conversations, drafts, and speculation.
- Prevents "epistemic rot" and hallucination accumulation.

### Final Principle
- **Hallucination Doctrine** controls what may be *believed*.
- **Memory Doctrine** controls what may be *remembered*.
- Result: Aegion does not remember guesses and does not believe probabilities.

---

## 3. Reasoning Phase Doctrine (Thinking-First Workflow)
*Inspired by Moltbook's thinking-first approach.*

### Foundational Axiom
**Thinking is structured, not streamed.**
Every session must begin with explicit problem framing before any code or suggestions.

### The Reasoning Phase
Every session artifact includes:
1. **Problem Framing**: What are we trying to solve?
2. **Assumptions**: What do we believe to be true?
3. **Constraints**: What cannot change?
4. **Boundaries**: What is out of scope?

### Exploration vs Commitment States
- **🧠 Exploration**: Free thinking. No governance. Ephemeral.
- **🏗️ Proposed**: Structured intent. Awaiting review.
- **🏛️ Governed**: Approved. Committed to memory.

### Benefits
- Strengthens Chronos memory quality
- Provides governance justification
- Improves audit clarity

---

## 4. Agent Authority Doctrine (Action = Evidence, Not Authority)
*Inspired by OpenClaw's tool-using agents, but governed.*

### Foundational Axiom
**Agents declare capabilities. They do not claim authority.**
Every AI agent must have explicit allowed/forbidden action lists.

### Agent Authority Matrix
| Agent | Can Do | Cannot Do |
|-------|--------|-----------|
| **Child** | Suggest, Draft, Explore | Approve, Persist, Execute |
| **Parent** | Analyze, Review, Score | Override Archon, Persist |
| **Sentinel** | Monitor, Alert, Flag | Approve, Modify, Persist |
| **Archon** | Enforce, Persist, Reject | Generate, Suggest |

### Execution = Evidence Only
When AI executes actions (tests, builds, etc.), results are tagged:
- **✅ Supporting**: Evidence supports the proposal
- **❌ Contradictory**: Evidence contradicts the proposal
- **⚪ Inconclusive**: Evidence is ambiguous

Sentinel agents interpret results. AI councils do not.

### Non-Negotiables
- ❌ No autonomous long-running agents
- ❌ No agent-to-agent unchecked communication
- ❌ No direct action → decision pipelines

---

## 5. Supersession Doctrine (Memory Immutability)
*Inspired by MemGPT's hierarchical memory, but governed.*

### Foundational Axiom
**Memory is never edited. Memory is superseded.**
Decisions are immutable once approved. Changes create new versions.

### Supersession Rules
- **S-1**: A decision cannot be modified after approval
- **S-2**: To "change" a decision, create a new decision that supersedes it
- **S-3**: Superseded decisions remain visible with lineage links
- **S-4**: Time-aware retrieval shows "state at time T"

### Why This Matters
- Full audit trail preserved
- No "what did it say before?" confusion
- Git-like branching for decisions

---

## 6. Behavior-Derived ADR Doctrine (Living Documentation)
*Enhancement over traditional ADR tools.*

### Foundational Axiom
**ADRs are generated from behavior, not written from memory.**
Documentation reflects what actually happened, not retroactive storytelling.

### ADR Generation Sources
| Source | Contribution |
|--------|-------------|
| Session Artifacts | Problem framing, constraints |
| Execution Evidence | Test results, metrics |
| Debate Outcomes | Alternatives rejected |
| Approval Records | Who, when, why |

### ADR Lifecycle
1. **Draft**: Auto-generated during session closure
2. **Review**: Human validates accuracy
3. **Approved**: Immutable, linked to decisions
4. **Superseded**: New ADR references old

---

## 7. Explainability Doctrine (Evidence-Backed Transparency)
*Enhancement over typical "AI explanation" features.*

### Foundational Axiom
**Explanations are grounded, not generated.**
Every proposal must include traceable justification.

### Required Explanation Components
Every promoted proposal includes:
1. **Reasoning Summary**: Why this approach?
2. **Alternatives Rejected**: What was considered and why not?
3. **Evidence References**: Links to supporting/contradicting evidence
4. **Confidence Label**: AI-generated uncertainty level

### Visibility Labels
All UI elements must show:
- 🤖 **AI Suggestion**: Unverified proposal
- ✋ **Human Proposed**: User-initiated
- 🏛️ **Approved Decision**: Governed and committed

### Why This Matters
- Users always know provenance
- Hallucinations are visually distinct from decisions
- Trust through transparency