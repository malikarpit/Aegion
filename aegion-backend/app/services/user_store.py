"""
Aegion User Store — Local File-Based Auth.

Stores user records in .aegion_data/users.json with bcrypt-hashed passwords.
Used exclusively in LOCAL/development mode (AEGION_AUTH_ADAPTER=mock).

Record shape:
    {
        "user_id": "usr_<ulid>",
        "email": "you@example.com",
        "display_name": "Your Name",
        "password_hash": "$2b$...",
        "workspace_id": "ws_default",
        "role": "admin",
        "created_at": "2026-...",
    }
"""

from __future__ import annotations

import json
import threading
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from ..core.logging import logger

_STORE_PATH = Path(".aegion_data/users.json")
_lock = threading.Lock()


# ─── Helpers ────────────────────────────────────────────────────────────────

def _load() -> dict[str, dict]:
    """Load users dict from disk. Returns {} if file missing or corrupt."""
    if not _STORE_PATH.exists():
        return {}
    try:
        return json.loads(_STORE_PATH.read_text(encoding="utf-8"))
    except Exception as exc:
        logger.warning(f"UserStore: failed to read {_STORE_PATH}: {exc}")
        return {}


def _save(users: dict[str, dict]) -> None:
    """Persist users dict to disk atomically (write-then-rename)."""
    _STORE_PATH.parent.mkdir(parents=True, exist_ok=True)
    tmp = _STORE_PATH.with_suffix(".tmp")
    tmp.write_text(json.dumps(users, indent=2, ensure_ascii=False), encoding="utf-8")
    tmp.replace(_STORE_PATH)


def _hash_password(password: str) -> str:
    import hashlib, os, base64
    salt = os.urandom(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 260_000)
    encoded = base64.b64encode(salt + dk).decode()
    return f"pbkdf2$sha256$260000${encoded}"


def _verify_password(password: str, stored_hash: str) -> bool:
    try:
        import hashlib, base64
        parts = stored_hash.split("$")
        # parts: ['pbkdf2', 'sha256', '260000', '<b64(salt+dk)>']
        raw = base64.b64decode(parts[3])
        salt = raw[:16]
        dk_stored = raw[16:]
        dk_check = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 260_000)
        return dk_check == dk_stored
    except Exception:
        return False


def _new_id(prefix: str) -> str:
    """Generate a short time-ordered ID without external deps."""
    import time, os, base64
    ts = int(time.time() * 1000).to_bytes(8, "big")
    rand = os.urandom(6)
    raw = base64.urlsafe_b64encode(ts + rand).decode().rstrip("=")
    return f"{prefix}_{raw}"


# ─── Public API ─────────────────────────────────────────────────────────────

def create_user(email: str, password: str, display_name: str) -> dict:
    """
    Create a new user record. Raises ValueError if email already exists.
    Returns the full user record (without password_hash).
    """
    email = email.strip().lower()
    with _lock:
        users = _load()

        # Collision check (email is the unique key)
        for record in users.values():
            if record["email"] == email:
                raise ValueError("email_exists")

        user_id = _new_id("usr")
        record = {
            "user_id": user_id,
            "email": email,
            "display_name": display_name.strip() or email.split("@")[0],
            "password_hash": _hash_password(password),
            "workspace_id": "ws_default",
            "role": "admin",  # First user / local mode = admin
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        users[user_id] = record
        _save(users)
        logger.info(f"UserStore: created user {email} ({user_id})")

    # Never return the hash to callers
    return _public(record)


def authenticate_user(email: str, password: str) -> Optional[dict]:
    """
    Verify email + password. Returns public user dict on success, None on failure.
    """
    email = email.strip().lower()
    with _lock:
        users = _load()

    for record in users.values():
        if record["email"] == email:
            if _verify_password(password, record.get("password_hash", "")):
                return _public(record)
            return None  # Wrong password
    return None  # Unknown email


def get_user_by_id(user_id: str) -> Optional[dict]:
    """Return public user dict by user_id, or None."""
    with _lock:
        users = _load()
    record = users.get(user_id)
    return _public(record) if record else None


def _public(record: dict) -> dict:
    """Strip sensitive fields before returning to callers."""
    return {k: v for k, v in record.items() if k != "password_hash"}
