"""
OPA Policy Engine Adapter.
Provides Policy-as-Code enforcement using structured rule definitions.
Replaces the original regex-based .rego parser with a typed policy registry
that is deterministic, testable, and does not depend on fragile regex parsing.

The governance.rego file is still the *documentation* of policy intent, but
runtime enforcement uses this structured evaluator.
"""

import os
from typing import Dict, Any, List, Optional
from dataclasses import dataclass, field

try:
    from ...core.logging import logger
except (ImportError, ValueError):
    import logging
    logging.basicConfig(level=logging.INFO)
    logger = logging.getLogger("OPAService")

@dataclass(frozen=True)
class TierPolicy:
    """Typed policy definition for a governance tier."""
    tier: str
    quorum: int
    min_evidence: int
    role_required: Optional[str] = None
    self_approval_allowed: bool = False


# ── Canonical Policy Table ──────────────────────────────────────────────────
# This is the single source of truth for tier governance rules.
# Changes here are auditable via git diff.

TIER_POLICIES: Dict[str, TierPolicy] = {
    "T0": TierPolicy(tier="T0", quorum=0, min_evidence=0, self_approval_allowed=True),
    "T1": TierPolicy(tier="T1", quorum=1, min_evidence=1),
    "T2": TierPolicy(tier="T2", quorum=2, min_evidence=2, role_required="architect"),
    "T3": TierPolicy(tier="T3", quorum=3, min_evidence=3, role_required="admin"),
}


@dataclass
class PolicyResult:
    """Result of a policy evaluation."""
    allow: bool
    reason: str
    violations: List[str] = field(default_factory=list)

    def to_dict(self) -> Dict[str, Any]:
        return {"allow": self.allow, "reason": self.reason, "violations": self.violations}


class OPAService:
    """
    Enforces governance policies using the structured TIER_POLICIES table.

    Replaces fragile regex-based .rego parsing with deterministic typed evaluation.
    """

    def __init__(self, policy_path: str = "app/policies/governance.rego"):
        self.policy_path = policy_path
        self.rules = TIER_POLICIES
        logger.info(
            f"OPAService initialized with {len(self.rules)} tier policies "
            f"(structured evaluator, rego file: {policy_path})"
        )

    def evaluate_policy(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Evaluate policy against input.

        Args:
            input_data: {
                "tier": "T1",
                "approvals": [{"user_id": ..., "role": ...}],
                "evidence": [...],
                "proposer_id": "...",  # optional: for self-approval check
            }

        Returns:
            {"allow": bool, "reason": str, "violations": [...]}
        """
        tier = input_data.get("tier")
        approvals = input_data.get("approvals", [])
        evidence = input_data.get("evidence", [])
        proposer_id = input_data.get("proposer_id")

        policy = self.rules.get(tier)
        if not policy:
            return PolicyResult(
                allow=False,
                reason=f"No policy defined for tier '{tier}'",
                violations=[f"unknown_tier:{tier}"],
            ).to_dict()

        violations: List[str] = []

        # ── Quorum Check ──
        if len(approvals) < policy.quorum:
            violations.append(
                f"quorum: need {policy.quorum} approvals, got {len(approvals)}"
            )

        # ── Evidence Check ──
        if len(evidence) < policy.min_evidence:
            violations.append(
                f"evidence: need {policy.min_evidence}, got {len(evidence)}"
            )

        # ── Role Check ──
        if policy.role_required:
            has_role = any(
                a.get("role") == policy.role_required for a in approvals
            )
            if not has_role:
                violations.append(
                    f"role: missing required approval from '{policy.role_required}'"
                )

        # ── Self-Approval Check ──
        if proposer_id and not policy.self_approval_allowed:
            self_approved = any(
                a.get("user_id") == proposer_id for a in approvals
            )
            if self_approved:
                violations.append(
                    f"self_approval: proposer '{proposer_id}' cannot approve their own proposal at tier {tier}"
                )

        if violations:
            return PolicyResult(
                allow=False,
                reason=f"Policy check failed: {'; '.join(violations)}",
                violations=violations,
            ).to_dict()

        return PolicyResult(allow=True, reason="Policy passed").to_dict()

    def get_tier_policy(self, tier: str) -> Optional[TierPolicy]:
        """Get the policy definition for a tier."""
        return self.rules.get(tier)


# ── Singleton ──────────────────────────────────────────────────────────────

_opa_service: Optional[OPAService] = None


def get_opa_service() -> OPAService:
    global _opa_service
    if _opa_service is None:
        policy_path = os.path.join(os.getcwd(), "app/policies/governance.rego")
        if not os.path.exists(policy_path):
            current_dir = os.path.dirname(os.path.abspath(__file__))
            policy_path = os.path.join(current_dir, "../../../policies/governance.rego")

        _opa_service = OPAService(policy_path=policy_path)
    return _opa_service
