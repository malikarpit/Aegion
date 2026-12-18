"""
State Machine Enforcement Helpers.

Thin wrappers around the StateMachine.transition() method that raise
HTTPException(409) when an invalid lifecycle transition is attempted.

Every successful transition emits an audit event via the event bus (Task 3.3).

Usage in route handlers:
    enforce_proposal_transition(proposal_id, current_status, "approved")
"""

from datetime import datetime, timezone
import uuid

from fastapi import HTTPException

from ..contracts.state_machines import (
    PROPOSAL_LIFECYCLE,
    DECISION_LIFECYCLE,
    SESSION_LIFECYCLE,
    INCIDENT_LIFECYCLE,
    PIPELINE_LIFECYCLE,
    StateTransitionError,
)
from ..core.logging import logger


def _emit_transition_event(
    lifecycle_name: str,
    entity_id: str,
    from_state: str,
    to_state: str,
) -> None:
    """
    Best-effort emit of a state transition audit event.

    Two persistence paths (both best-effort, never raises):
    1. Supabase `lifecycle_audit` table  — durable query store
    2. In-process event bus              — real-time subscribers

    Never raises — failures are logged as warnings. This ensures state
    machine enforcement is never blocked by event bus or DB issues.
    """
    event_id = f"transition-{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc)

    # ── Path 1: Durable persistence to lifecycle_audit table ──
    try:
        from ..core.config import settings
        if settings.storage_mode != "LOCAL":
            from ..db.supabase_client import get_supabase_client
            get_supabase_client().table("lifecycle_audit").insert({
                "event_id": event_id,
                "lifecycle": lifecycle_name,
                "entity_id": entity_id,
                "from_state": from_state,
                "to_state": to_state,
                "timestamp": now.isoformat(),
            }).execute()
    except Exception as exc:
        logger.warning(f"Lifecycle audit DB persist failed (non-fatal): {exc}")

    # ── Path 2: In-process event bus for real-time subscribers ──
    try:
        from ..adapters.inprocess.event_bus import get_event_bus
        from ..ports.events import Event, EventCategory

        event = Event(
            event_id=event_id,
            category=EventCategory.AUDIT,
            event_type=f"lifecycle.{lifecycle_name.lower()}.transitioned",
            timestamp=now,
            source="lifecycle_enforcer",
            payload={
                "entity_id": entity_id,
                "lifecycle": lifecycle_name,
                "from_state": from_state,
                "to_state": to_state,
            },
        )

        import asyncio
        try:
            loop = asyncio.get_running_loop()
            loop.create_task(get_event_bus().publish(event))
        except RuntimeError:
            pass  # No running loop — skip (sync test contexts)

    except Exception as exc:
        logger.warning(f"Transition event bus emission failed (non-fatal): {exc}")


def _enforce(lifecycle, entity_id: str, current: str, target: str) -> str:
    """
    Validate and execute a state transition.

    Returns the new state on success.
    Raises HTTPException(409) on invalid transition.
    Emits audit event on success (Task 3.3).
    """
    try:
        new_state = lifecycle.transition(entity_id, current, target)
    except StateTransitionError as exc:
        logger.error(
            f"State transition blocked: {exc}",
            entity_id=entity_id,
            current_state=current,
            target_state=target,
        )
        raise HTTPException(
            status_code=409,
            detail=(
                f"Invalid state transition for {lifecycle.name} '{entity_id}': "
                f"'{current}' → '{target}' is not allowed. "
                f"Valid targets from '{current}': {lifecycle.valid_transitions(current)}"
            ),
        )

    # Task 3.3: Persist transition as audit event
    _emit_transition_event(lifecycle.name, entity_id, current, target)

    return new_state


def enforce_proposal_transition(proposal_id: str, current: str, target: str) -> str:
    """Enforce Proposal lifecycle: draft → pending → approved/rejected → superseded."""
    return _enforce(PROPOSAL_LIFECYCLE, proposal_id, current, target)


def enforce_decision_transition(decision_id: str, current: str, target: str) -> str:
    """Enforce Decision lifecycle: proposed → approved → active → superseded/revoked."""
    return _enforce(DECISION_LIFECYCLE, decision_id, current, target)


def enforce_session_transition(session_id: str, current: str, target: str) -> str:
    """Enforce Session lifecycle: initializing → active → paused → terminated."""
    return _enforce(SESSION_LIFECYCLE, session_id, current, target)


def enforce_incident_transition(incident_id: str, current: str, target: str) -> str:
    """Enforce Incident lifecycle: triggered → investigating → mitigating → resolved/escalated."""
    return _enforce(INCIDENT_LIFECYCLE, incident_id, current, target)


def enforce_pipeline_transition(pipeline_id: str, current: str, target: str) -> str:
    """Enforce Pipeline lifecycle: created → running → completed/failed/cancelled."""
    return _enforce(PIPELINE_LIFECYCLE, pipeline_id, current, target)
