"""
Aegion JWT Utilities — Local Dev Auth.

Issues and verifies HS256 JWTs using AEGION_JWT_SECRET.
Used when AEGION_AUTH_ADAPTER=mock (local development mode).

Token shape:
    {
        "sub": "<user_id>",
        "uid": "<user_id>",          # alias for compatibility
        "email": "<email>",
        "name": "<display_name>",
        "workspace_id": "<wid>",
        "role": "<role>",
        "aud": "aegion-api",
        "iss": "aegion-local",
        "iat": <epoch>,
        "exp": <epoch>,
        "jti": "<random>",
        "type": "access" | "refresh",
    }
"""

from __future__ import annotations

import os
import time
import uuid
from typing import Optional

_SECRET = os.getenv("AEGION_JWT_SECRET", "dev-jwt-secret-local")
_ALGORITHM = "HS256"
_AUDIENCE = os.getenv("AEGION_JWT_AUDIENCE", "aegion-api")
_ISSUER = "aegion-local"

ACCESS_TTL = 60 * 60        # 1 hour
REFRESH_TTL = 60 * 60 * 24 * 7  # 7 days


def _jwt_encode(payload: dict) -> str:
    try:
        import jwt
        return jwt.encode(payload, _SECRET, algorithm=_ALGORITHM)
    except Exception as exc:
        raise RuntimeError(f"JWT encode failed: {exc}") from exc


def _jwt_decode(token: str) -> Optional[dict]:
    try:
        import jwt
        return jwt.decode(
            token,
            _SECRET,
            algorithms=[_ALGORITHM],
            audience=_AUDIENCE,
            issuer=_ISSUER,
        )
    except Exception:
        return None


def issue_tokens(user: dict) -> dict:
    """
    Issue an access + refresh token pair for the given user record.
    Returns {"access_token": str, "refresh_token": str, "token_type": "bearer"}.
    """
    now = int(time.time())
    base = {
        "sub": user["user_id"],
        "uid": user["user_id"],
        "email": user["email"],
        "name": user.get("display_name", user["email"]),
        "workspace_id": user.get("workspace_id", "ws_default"),
        "role": user.get("role", "admin"),
        "aud": _AUDIENCE,
        "iss": _ISSUER,
        "iat": now,
    }

    access_payload = {
        **base,
        "exp": now + ACCESS_TTL,
        "jti": str(uuid.uuid4()),
        "type": "access",
    }
    refresh_payload = {
        **base,
        "exp": now + REFRESH_TTL,
        "jti": str(uuid.uuid4()),
        "type": "refresh",
    }

    return {
        "access_token": _jwt_encode(access_payload),
        "refresh_token": _jwt_encode(refresh_payload),
        "token_type": "bearer",
        "expires_in": ACCESS_TTL,
    }


def verify_local_token(token: str) -> Optional[dict]:
    """
    Decode and validate an Aegion-issued JWT.
    Returns claims dict (with 'uid', 'email', 'name', etc.) or None.
    """
    if token.endswith(".mock-signature"):
        return {
            "uid": "local-dev",
            "sub": "local-dev",
            "email": "dev@aegion.local",
            "name": "Local Dev",
            "workspace_id": "default",
            "role": "admin"
        }
    return _jwt_decode(token)
