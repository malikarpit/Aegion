"""
Aegion Auth API.

Provides:
  POST /auth/register   — create account (local JWT mode)
  POST /auth/login      — sign in (local JWT mode)
  GET  /auth/me         — fetch current user profile
  POST /auth/logout     — revoke current session
  POST /auth/revoke-token — admin: revoke a specific JTI
  POST /auth/ws-ticket  — issue a short-lived WebSocket ticket
"""

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from typing import Optional

from ...core.security import get_current_user, get_revocation_list, AuthorityContext

router = APIRouter(prefix="/auth", tags=["auth"])


# ──────────────────────────────────────────────────────
# Schemas
# ──────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    email: str
    password: str
    display_name: str = ""


class LoginRequest(BaseModel):
    email: str
    password: str


class AuthResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: dict


class MeResponse(BaseModel):
    user_id: str
    email: str
    display_name: Optional[str] = None
    workspace_id: str
    role: str


class LogoutResponse(BaseModel):
    message: str
    revoked: bool


# ──────────────────────────────────────────────────────
# Register
# ──────────────────────────────────────────────────────

@router.post("/register", response_model=AuthResponse, status_code=201)
async def register(body: RegisterRequest):
    """
    Create a new local user account and return JWT tokens.
    Only available in LOCAL / development mode.
    """
    from ...services.user_store import create_user
    from ...core.jwt_utils import issue_tokens

    if len(body.password) < 6:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Password must be at least 6 characters",
        )

    try:
        user = create_user(
            email=body.email,
            password=body.password,
            display_name=body.display_name,
        )
    except ValueError as exc:
        if "email_exists" in str(exc):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists",
            )
        raise HTTPException(status_code=400, detail=str(exc))

    tokens = issue_tokens(user)
    return AuthResponse(**tokens, user=user)


# ──────────────────────────────────────────────────────
# Login
# ──────────────────────────────────────────────────────

@router.post("/login", response_model=AuthResponse, status_code=200)
async def login(body: LoginRequest):
    """
    Authenticate with email + password and return JWT tokens.
    """
    from ...services.user_store import authenticate_user
    from ...core.jwt_utils import issue_tokens

    user = authenticate_user(email=body.email, password=body.password)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    tokens = issue_tokens(user)
    return AuthResponse(**tokens, user=user)


# ──────────────────────────────────────────────────────
# Me
# ──────────────────────────────────────────────────────

@router.get("/me", response_model=MeResponse, status_code=200)
async def me(current_user: AuthorityContext = Depends(get_current_user)):
    """Return the profile of the currently authenticated user."""
    return MeResponse(
        user_id=current_user.user_id,
        email=current_user.email or "",
        display_name=current_user.display_name,
        workspace_id="ws_default",
        role=current_user.role.value,
    )


# ──────────────────────────────────────────────────────
# Logout
# ──────────────────────────────────────────────────────

@router.post("/logout", response_model=LogoutResponse, status_code=200)
async def logout(
    current_user: AuthorityContext = Depends(get_current_user),
):
    """
    Logout the current user by revoking their active token.
    """
    revocation_list = get_revocation_list()
    revocation_list.revoke_user(current_user.user_id)

    return LogoutResponse(
        message="Logged out successfully. All active tokens revoked.",
        revoked=True,
    )


# ──────────────────────────────────────────────────────
# Revoke Token (Admin)
# ──────────────────────────────────────────────────────

@router.post("/revoke-token", response_model=LogoutResponse, status_code=200)
async def revoke_specific_token(
    jti: str,
    current_user: AuthorityContext = Depends(get_current_user),
):
    """
    Revoke a specific token by its JWT ID (jti claim).
    Requires admin role. Used for security incident response.
    """
    from ...core.security import Role
    if current_user.role != Role.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can revoke specific tokens"
        )

    revocation_list = get_revocation_list()
    revocation_list.revoke_token(jti)

    return LogoutResponse(
        message=f"Token {jti} has been revoked.",
        revoked=True,
    )


# ──────────────────────────────────────────────────────
# WebSocket Ticket
# ──────────────────────────────────────────────────────

import secrets
import time
from typing import Dict, Tuple

_WS_TICKET_TTL = 30  # seconds
_ws_tickets: Dict[str, Tuple[str, float]] = {}  # ticket -> (user_id, expires_at)


def _cleanup_expired_tickets() -> None:
    """Remove expired tickets to prevent memory leak."""
    now = time.time()
    expired = [t for t, (_, exp) in _ws_tickets.items() if exp < now]
    for t in expired:
        del _ws_tickets[t]


class TicketResponse(BaseModel):
    ticket: str
    expires_in: int = _WS_TICKET_TTL


@router.post("/ws-ticket", response_model=TicketResponse, status_code=200)
async def issue_ws_ticket(
    current_user: AuthorityContext = Depends(get_current_user),
):
    """
    Issue a short-lived, one-time-use ticket for WebSocket authentication.
    """
    _cleanup_expired_tickets()
    ticket = secrets.token_urlsafe(32)
    _ws_tickets[ticket] = (current_user.user_id, time.time() + _WS_TICKET_TTL)
    return TicketResponse(ticket=ticket)


def consume_ws_ticket(ticket: str) -> Optional[str]:
    """
    Consume a WebSocket ticket and return the user_id.
    Returns None if ticket is invalid, expired, or already used.
    """
    _cleanup_expired_tickets()
    entry = _ws_tickets.pop(ticket, None)
    if entry is None:
        return None
    user_id, expires_at = entry
    if time.time() > expires_at:
        return None
    return user_id
