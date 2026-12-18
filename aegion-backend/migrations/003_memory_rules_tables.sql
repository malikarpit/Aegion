-- ============================================================
-- Migration 003: Memory & Rules Tables
-- ============================================================
-- Purpose: Adds canonical persistence for the Memory and Rules
--          subsystems, replacing JSON-file-backed stores.
-- Idempotent: Uses CREATE TABLE IF NOT EXISTS throughout.
-- ============================================================

-- ── Memory Entries ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS memories (
    memory_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    TEXT NOT NULL DEFAULT 'default',
    key             TEXT NOT NULL,
    value           JSONB NOT NULL DEFAULT '{}',
    scope           TEXT NOT NULL DEFAULT 'repository',
    scope_id        TEXT NOT NULL DEFAULT '',
    tags            TEXT[] NOT NULL DEFAULT '{}',
    source          TEXT,
    confidence      REAL NOT NULL DEFAULT 1.0,
    created_by      TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ,
    superseded      BOOLEAN NOT NULL DEFAULT FALSE,
    superseded_by   UUID REFERENCES memories(memory_id),
    superseded_at   TIMESTAMPTZ,
    supersession_reason TEXT
);

CREATE INDEX IF NOT EXISTS idx_memories_workspace ON memories(workspace_id);
CREATE INDEX IF NOT EXISTS idx_memories_key       ON memories(key);
CREATE INDEX IF NOT EXISTS idx_memories_scope     ON memories(scope, scope_id);
CREATE INDEX IF NOT EXISTS idx_memories_tags      ON memories USING gin(tags);

-- ── Governance Rules ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS rules (
    rule_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    TEXT NOT NULL DEFAULT 'default',
    name            TEXT NOT NULL,
    description     TEXT NOT NULL DEFAULT '',
    condition       TEXT NOT NULL,
    action          TEXT NOT NULL,
    scope           TEXT NOT NULL DEFAULT 'repository',
    scope_id        TEXT NOT NULL DEFAULT '',
    priority        TEXT NOT NULL DEFAULT 'medium',
    enabled         BOOLEAN NOT NULL DEFAULT TRUE,
    tags            TEXT[] NOT NULL DEFAULT '{}',
    config          JSONB NOT NULL DEFAULT '{}',
    created_by      TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_rules_workspace ON rules(workspace_id);
CREATE INDEX IF NOT EXISTS idx_rules_scope     ON rules(scope, scope_id);
CREATE INDEX IF NOT EXISTS idx_rules_enabled   ON rules(enabled) WHERE enabled = TRUE;

-- ── Lifecycle Audit Trail ───────────────────────────────────
-- Persistent record of all state machine transitions (Task 3.3)
CREATE TABLE IF NOT EXISTS lifecycle_audit (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    event_id        TEXT NOT NULL UNIQUE,
    lifecycle       TEXT NOT NULL,
    entity_id       TEXT NOT NULL,
    from_state      TEXT NOT NULL,
    to_state        TEXT NOT NULL,
    actor_id        TEXT,
    timestamp       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_lifecycle_entity ON lifecycle_audit(entity_id);
CREATE INDEX IF NOT EXISTS idx_lifecycle_type   ON lifecycle_audit(lifecycle);
