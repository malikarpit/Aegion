# Aegion API Reference

> **Base URL**: `http://localhost:8000/api/v1`
> **Auth**: `Authorization: Bearer <JWT>` | Mock auth in local dev
> **Docs**: Interactive Swagger at `http://localhost:8000/docs`

---

## API Modules Overview

Aegion's backend exposes **55 route modules** with **250+ endpoints** across 18 functional domains.

| Domain | Prefix | Module | Purpose |
|--------|--------|--------|---------|
| **Sessions** | `/sessions` | `sessions.py` | Session lifecycle (create, close, restore, list) |
| **Proposals** | `/proposals` | `proposals.py` | Governance proposals (create, approve, reject, vote, review) |
| **Decisions** | `/decisions` | `decisions.py` | Immutable decision records, supersession |
| **Council** | `/council` | `council.py` | AI council invocation, streaming deliberation |
| **Council Analytics** | `/council/analytics` | `council_analytics.py` | Council performance metrics, model usage |
| **Workspaces** | `/workspaces` | `workspaces.py` | Workspace CRUD, member management, invitations |
| **Evidence** | `/evidence` | `evidence.py` | Evidence submission, freshness checks, snapshots |
| **Sentinel** | `/sentinel` | `sentinel.py` | Drift detection, risk analysis, security scanning |
| **Chronos** | `/chronos` | `chronos.py` | ADR management, lineage tracking |
| **Memory** | `/memory` | `memory.py` | Semantic memory search, knowledge retrieval |
| **Architecture** | `/architecture` | `architecture.py` | Architecture timeline, ADR graph data |
| **Tasks** | `/tasks` | `tasks.py` | Task inbox, assignments, status tracking |
| **Skills** | `/skills` | `skills.py` | Skill catalog management |
| **Checkpoints** | `/checkpoints` | `checkpoints.py` | Session checkpoints, restoration |
| **Rules** | `/rules` | `rules.py` | Governance rule definitions |
| **War Room** | `/warroom` | `warroom.py` | Incident response, structured debates |
| **Collaboration** | `/collaboration` | `collaboration.py` | Real-time presence, conflict detection |
| **Presence** | `/presence` | `presence.py` | User presence tracking |
| **Ghost Text** | `/ghost-text` | `ghost_text.py` | AI inline completions for VS Code |
| **Reasoning** | `/reasoning` | `reasoning.py` | Reasoning chain exploration |
| **Modes** | `/modes` | `modes.py` | Session mode management (explore/focus/work) |
| **Drafts** | `/drafts` | `drafts.py` | Draft persistence and recovery |
| **Praxis** | `/praxis` | `praxis.py` | Sandboxed code execution |
| **Audit** | `/audit` | `audit.py` | Tamper-resistant audit log, chain verification |
| **Admin** | `/admin` | `admin.py` | System administration |
| **Governance** | `/governance` | `governance.py` | Governance policy management, freeze controls |
| **Delegation** | `/delegation` | `delegation.py` | Cloud task delegation |
| **Diff Review** | `/diff-review` | `diff_review.py` | Code review comments, patch application |
| **Rejections** | `/rejections` | `rejections.py` | Rejection artifacts, stats, trends |
| **Pipelines** | `/pipelines` | `pipelines.py` | Decision pipelines (hypothesis → decision) |
| **Recovery** | `/recovery` | `recovery.py` | Session recovery |
| **Stream** | `/stream` | `stream.py` | Server-Sent Events (SSE) |
| **WebSocket** | `/ws` | `websocket.py` | Real-time bidirectional communication |
| **Auth** | `/auth` | `auth.py` | Authentication, WebSocket ticket exchange |
| **Health** | `/health` | `health.py` | Liveness, readiness, deep health checks |
| **Secrets** | `/secrets` | `secrets.py` | Secret management (vault) |
| **MCP** | `/mcp` | `mcp.py` | Model Context Protocol server |
| **Terminal** | `/terminal` | `terminal.py` | Remote terminal sessions |
| **Browser** | `/browser` | `browser.py` | Browser automation |
| **Agents** | `/agents` | `agents.py` | AI agent orchestration |
| **ChatOps** | `/chatops` | `chatops.py` | Slack integration, webhooks |
| **AI Commands** | `/ai` | `ai_commands.py` | Direct AI command execution |
| **Models** | `/models` | `models.py` | LLM model registry |
| **Model Settings** | `/model-settings` | `model_settings.py` | Per-workspace model configuration |
| **Repo Intelligence** | `/repo` | `repo.py` | Repository analysis |
| **Thoughts** | `/thoughts` | `thoughts.py` | Thought stream management |
| **Graph Data** | `/graph` | `graph_data.py` | Knowledge graph queries |
| **Batch** | `/batch` | `batch.py` | Batch operations |
| **Gateway** | `/` | `gateway.py` | API gateway health |

---

## Key Endpoints (Demo-Ready)

### Session Lifecycle
```
POST   /sessions                     → Create new governance session
GET    /sessions/{id}                → Get session details
POST   /sessions/{id}/close          → Close session (with optional artifact distillation)
GET    /sessions                     → List all sessions
```

### Governance Flow
```
POST   /proposals                    → Create governance proposal (auto-tiered T0–T3)
GET    /proposals/{id}               → Get proposal details
POST   /proposals/{id}/approve       → Approve proposal (tier-gated)
POST   /proposals/{id}/reject        → Reject with reason
POST   /proposals/{id}/vote          → Cast vote on proposal
POST   /proposals/{id}/review        → Submit code review
GET    /proposals/{id}/activity      → Activity feed for proposal
```

### AI Council
```
POST   /council/invoke               → Invoke multi-agent AI council
POST   /council/stream               → Stream council deliberation (SSE)
GET    /council/analytics/summary    → Council performance metrics
```

### Knowledge & Memory
```
GET    /memory?query=...             → Semantic memory search
POST   /evidence/submit              → Submit evidence artifact
GET    /chronos/adrs                 → List Architecture Decision Records
GET    /chronos/lineage/{adr_id}     → ADR lineage graph
```

### Real-Time
```
WS     /ws/{workspace_id}            → WebSocket (collaboration, state sync)
GET    /stream/{workspace_id}        → SSE stream (council results, alerts)
```

### Health
```
GET    /health/ready                 → Readiness probe
GET    /health/live                  → Liveness probe
GET    /health/deep                  → Deep health check (all subsystems)
```

---

## Request/Response Conventions

### Required Headers
| Header | Description | Example |
|--------|-------------|---------|
| `Authorization` | JWT Bearer token | `Bearer eyJ...` |
| `X-Aegion-Session` | Active session ID (most endpoints) | `sess_abc123` |
| `X-Workspace-ID` | Workspace scope | `ws_default` |
| `Content-Type` | Always JSON | `application/json` |

### Response Format
All responses follow a consistent JSON structure:
```json
{
  "id": "uuid",
  "created_at": "2026-04-27T08:00:00Z",
  "status": "active",
  "...": "domain-specific fields"
}
```

### Error Format
```json
{
  "detail": "Human-readable error message",
  "status_code": 422,
  "errors": [
    {"field": "title", "message": "Field required"}
  ]
}
```

### Status Codes
| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 204 | No Content (delete operations) |
| 400 | Bad Request (validation failed) |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient role/tier) |
| 404 | Not Found |
| 409 | Conflict (duplicate proposal, already approved) |
| 429 | Rate Limited |
| 503 | Service Unavailable (system frozen) |

---

## Middleware Pipeline

Every request passes through 6 middleware layers (see [Runtime Flow](architecture/runtime-flow.md)):

```
→ CorrelationID (assigns X-Correlation-ID)
  → SecurityHeaders (HSTS, CSP, X-Frame-Options)
    → RequestSizeLimit (rejects >10MB)
      → RateLimit (sliding window per client)
        → SessionGuard (enforces X-Aegion-Session)
          → WorkspaceIsolation (scopes to workspace)
            → Route Handler
```

---

## Interactive Documentation

When the backend is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **OpenAPI JSON**: http://localhost:8000/openapi.json
