# Database Migrations

## Authority

**Canonical source**: `supabase/migrations/` (timestamped Supabase-style migrations)

These files (`aegion-backend/migrations/`) are **supplementary quick-reference** copies
that consolidate related tables into logical groups for developer onboarding and local setup.
They are idempotent (`CREATE TABLE IF NOT EXISTS`) and can be applied to a local PostgreSQL
instance for development, but they do NOT supersede the Supabase migrations.

## Files

| File | Contents | Supabase Equivalent |
|------|----------|---------------------|
| `001_core_tables.sql` | skills, task_runs, checkpoints, batch_queue | `20260409000000_core_schema.sql` |
| `002_application_tables.sql` | 18 application tables | `20260409000000_core_schema.sql` + `20260409000007_vault_settings_alerts.sql` |
| `003_memory_rules_tables.sql` | memories, rules, lifecycle_audit | `20260409000006_memory_rules_reasoning.sql` |

## Canonical Migration Order (Supabase)

1. `20260409000000_core_schema.sql` — Core tables + graph
2. `20260409000001_durable_store.sql` — KV store
3. `20260409000002_graph_functions.sql` — Graph SQL functions
4. `20260409000003_session_checkpoints.sql` — Session + checkpoints
5. `20260409000004_cost_tracking.sql` — Cost tracking
6. `20260409000005_semantic_cache.sql` — Semantic cache (pgvector)
7. `20260409000006_memory_rules_reasoning.sql` — Memory, rules, reasoning
8. `20260409000007_vault_settings_alerts.sql` — Vault, settings, alerts
9. `20260410000001_council_config.sql` — Council configuration
10. `20260410000002_council_findings.sql` — Council findings
11. `20260418000001_council_results.sql` — Council results
12. `20260424000001_missing_tables.sql` — Late-added tables
