# Aegion Doctrines: Safety & Integrity

## 7. Evidence Integrity Doctrine
**Foundational Axiom**: Evidence is not truth. Evidence is an input with provenance.

### Mandatory Principles
- **Trust Classification**:
  - Deterministic (Tests, Compilers)
  - Observational (Logs, Metrics)
  - Testimonial (Human Input)
  - Probabilistic (AI Output)
- **Critical Rule**: No decision may rely on a single evidence class.
  - Prevents "AI said so" or "Tests passed therefore correct".

---

## 8. Scope & Intent Preservation Doctrine
**Foundational Axiom**: Decisions are valid only within their declared scope.

### Rules
- **Explicit Scope**: Every decision declares module/system/org scope.
- **Generalization Check**: Future reasoning must refuse to generalize outside scope.
- **Cross-Scope Usage**: Requires re-approval and new tier classification.
  - Prevents "This worked there, so it applies here" drift.

---

## 9. Operational Boundary Doctrine (Performance Safety)
**Foundational Axiom**: A correct system that cannot respond is a failed system.

### Rules
- **Latency Safety**: Worst-case latency and degradation modes must be declared.
- **Under Load**: 1. Correctness > 2. Completeness > 3. Speed.
- **Overload Handling**: Sentinel degrades to *conservative blocking*, never skips checks.
- **Forbidden**: Disabling governance for speed. Bypassing verification under pressure.

---

## 10. Cognitive Safety Doctrine
**Foundational Axiom**: Users must never be misled about what the system knows, assumes, or guarantees.

### Rules
- **Distinguish Facts vs Interpretations**: Distinct UI/Language.
- **Label Uncertainty**: Never use authoritative tone when guessing.
- **Scale Explanations**: Adapt to user role/expertise.
- **Silence > Misleading Verbosity**: Better to say nothing than imply false certainty.

---

## Final Epistemic Constitution (Expanded)

**The 10 Families of Aegion Doctrine:**
1. Hallucination Governance
2. Memory Persistence
3. Governance & Authority
4. Design Principles
5. AI Agent Behavior
6. Failure & Resilience
7. Security & Zero-Trust
8. Human Responsibility & Evolution
9. **Evidence Integrity**
10. **Scope & Cognitive Safety**
