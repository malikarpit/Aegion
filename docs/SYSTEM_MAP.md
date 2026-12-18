# Aegion System Map — 5-Component Architecture

> **The definitive guide** to how all Aegion components connect, communicate, and work together.
> Updated: April 2026

---

## 1. Component Overview

Aegion is a **governed multi-agent AI council** built from 5 cooperating components:

| # | Component | Directory | Tech Stack | Role |
|---|-----------|-----------|-----------|------|
| 1 | **Brain** | `aegion-backend/` | Python 3.12 · FastAPI · Supabase | Central API, governance engine, AI council, session management |
| 2 | **Dashboard** | `aegion-frontend/` | Next.js 15 · React · TypeScript | Web UI — login, dashboard, admin, council analytics |
| 3 | **Organism** | `aegion-organism/` | Next.js 15 · Three.js · WebGL · GLSL | 3D cognitive visualization — living metaphor of the system |
| 4 | **Sidebar OS** | `aegion-extension/` | TypeScript · Svelte · esbuild · Vite | VS Code extension — rich Svelte sidebar, ghost text, telemetry |
| 5 | **Command Center** | `aegion-vscode/` | TypeScript · Webpack | VS Code extension — 33 webview panels, full governance workflow |

---

## 2. Architecture Diagram

```
                         ┌──────────────────────────────┐
                         │       aegion-backend          │
                         │      FastAPI · :8000          │
                         │                              │
                         │  REST:  /api/v1/*            │
                         │  WS:    /api/v1/ws/{wksp}    │
                         │  SSE:   /api/v1/stream/*     │
                         │  Docs:  /docs (Swagger)      │
                         │  Health: /api/v1/health/ready │
                         └──────────┬───────────────────┘
                                    │
              ┌─────────────────────┼─────────────────────┐
              │                     │                     │
    ┌─────────▼──────────┐ ┌───────▼──────────┐ ┌────────▼───────────────┐
    │  aegion-frontend    │ │ aegion-organism   │ │ VS Code Extensions     │
    │  Next.js · :3000    │ │ Next.js · :3001   │ │                        │
    │                     │ │                   │ │ aegion-extension       │
    │  • Landing page     │ │ • 3D Heart scene  │ │ (Svelte sidebar)       │
    │  • Login / Signup   │ │ • Brain cortex    │ │ • Cognitive Panel      │
    │  • Dashboard (13pg) │ │ • Strata memory   │ │ • Ghost Text           │
    │  • Admin panel      │ │ • Sentinel scan   │ │ • Intent Predictor     │
    │  • Chat interface   │ │ • Council debate  │ │ • Offline Manager      │
    │  • Knowledge graph  │ │ • Energy flow     │ │                        │
    │                     │ │ • Nexus collab    │ │ aegion-vscode          │
    │  Protocol: REST     │ │ • Workspace       │ │ (33 Panels)            │
    │                     │ │                   │ │ • Dashboard            │
    │  Auth: Firebase JWT │ │ Protocol: REST+WS │ │ • WarRoom              │
    └─────────────────────┘ │                   │ │ • AuditLog             │
                            │ Auth: Firebase JWT│ │ • Timeline             │
                            └───────────────────┘ │ • Council Panel        │
                                                  │ • Skill Catalog        │
                                                  │ • Memory Rules         │
                                                  │ • 37+ commands         │
                                                  │                        │
                                                  │ Protocol: REST+WS+SSE │
                                                  │ Auth: SecretStorage JWT│
                                                  └────────────────────────┘
```

---

## 3. Port Assignments

| Component | Port | URL | Start Command |
|-----------|------|-----|---------------|
| Backend | **8000** | http://localhost:8000 | `cd aegion-backend && uvicorn app.main:app --reload --port 8000` |
| Dashboard | **3000** | http://localhost:3000 | `cd aegion-frontend && npm run dev` |
| Organism | **3001** | http://localhost:3001 | `cd aegion-organism && npm run dev -- --port 3001` |
| Sidebar OS | — | VS Code Extension Host | Open `aegion-extension/` in VS Code → F5 |
| Command Center | — | VS Code Extension Host | Open `aegion-vscode/` in VS Code → F5 |

---

## 4. Startup Sequence

> Start in this exact order. Each component depends on the one before it.

### Step 1: Backend (the Brain)
```bash
cd aegion-backend
source .venv/bin/activate  # if using venv
uvicorn app.main:app --reload --port 8000
```
**Wait for**: `Aegion startup: all routes validated, graph ready`

Verify: `curl http://localhost:8000/api/v1/health/ready`

### Step 2: Dashboard Frontend
```bash
cd aegion-frontend
npm run dev
# Starts on :3000 by default
```
Verify: Open http://localhost:3000

### Step 3: Organism (3D Visualization)
```bash
cd aegion-organism
npm run dev -- --port 3001
```
Verify: Open http://localhost:3001

### Step 4: VS Code Extensions (pick one or both)

**Sidebar OS (aegion-extension)**:
1. Open `aegion-extension/` folder in a VS Code window
2. Press `F5` → launches Extension Development Host
3. Look for "Aegion" in the Activity Bar sidebar

**Command Center (aegion-vscode)**:
1. Open `aegion-vscode/` folder in a **separate** VS Code window
2. Press `F5` → launches Extension Development Host
3. Open Command Palette → type "Aegion:" to see 37+ commands

> ⚠️ **Do NOT run both extensions in the same VS Code window** — they share the `aegion.*` command namespace and will conflict. Use separate VS Code windows.

---

## 5. Communication Contracts

### 5.1 REST API (all components → backend)

**Base URL**: `http://localhost:8000/api/v1`

| Endpoint Group | Key Routes | Used By |
|---|---|---|
| Sessions | `POST /sessions`, `GET /sessions/{id}` | Extensions, Dashboard |
| Proposals | `POST /sessions/{id}/proposals`, `PUT /.../approve` | Extensions, Dashboard |
| Decisions | `GET /decisions`, `POST /decisions/{id}/supersede` | Extensions, Dashboard |
| Council | `POST /council/invoke`, `POST /council/stream` | Extensions |
| Memory | `GET /memory?query=...` | Extensions, Dashboard |
| Ghost Text | `POST /ghost-text/complete` | Sidebar OS extension |
| Health | `GET /health/ready`, `GET /health/live` | All components |
| Model Settings | `GET/PUT /model-settings/*` | Extensions, Dashboard |
| Timeline | `GET /chronos/*` | Dashboard, Extensions |
| Sentinel | `GET /sentinel/*` | Dashboard, Extensions |

### 5.2 WebSocket (real-time sync)

**Endpoint**: `ws://localhost:8000/api/v1/ws/{workspace_id}`

| Direction | Message Type | Purpose |
|---|---|---|
| Client → Server | `join_session` | Join a governance session |
| Client → Server | `cursor_update` | Share cursor position (collaboration) |
| Client → Server | `state_sync` | Request current state |
| Client → Server | `ping` | Heartbeat |
| Server → Client | `participant.joined` | New user joined workspace |
| Server → Client | `participant.left` | User left |
| Server → Client | `cursor.updated` | Another user's cursor moved |
| Server → Client | `state.changed` | Session state changed |
| Server → Client | `proposal.updated` | Proposal was modified |
| Server → Client | `pong` | Heartbeat response |

**Used by**: Both extensions + Organism (for real-time 3D state)

### 5.3 SSE (Server-Sent Events)

**Endpoint**: `GET /api/v1/stream/{workspace_id}`

Used for one-way server → client streaming (council deliberation results, reasoning chains).

### 5.4 Custom Headers

| Header | Purpose | Set By |
|---|---|---|
| `Authorization: Bearer <JWT>` | Authentication | All clients |
| `X-Aegion-Session: <session_id>` | Active session context | Extensions |
| `X-Aegion-Client: vscode-extension/0.1.0` | Client identification | Extensions |
| `X-Workspace-ID: <workspace_id>` | Workspace scoping | All clients |
| `X-Request-ID: <uuid>` | Request correlation | Middleware auto |
| `X-Aegion-Custom-Key: <key>` | User's own API key override | Dashboard |

---

## 6. Auth Flow

### Local Development (Demo Mode)
```
Backend:  AUTH_ADAPTER=mock  →  accepts any token, returns mock user
Frontend: Firebase SDK with dummy keys  →  generates tokens
Extensions: AuthManager  →  uses SecretStorage or mock token
```

All components use **mock authentication** in local dev. No real Firebase project needed.

### Production
```
Backend:  AUTH_ADAPTER=firebase  →  verifies real Firebase JWTs
Frontend: Firebase SDK with real keys  →  real Google/email auth
Extensions: FirebaseAuthProvider  →  real OAuth flow via VS Code
```

---

## 7. Data Flow — End-to-End Example

**Scenario**: Developer creates a proposal in the VS Code extension

```
1. Developer opens Command Palette → "Aegion: Create Proposal"
   └─ aegion-vscode/src/extension.ts:216 → createProposal command

2. Extension collects: title, description, impact level, reversibility
   └─ Shows VS Code InputBox prompts sequentially

3. Extension sends REST request:
   POST http://localhost:8000/api/v1/sessions/{session_id}/proposals
   Headers: Authorization, X-Aegion-Session
   Body: { title, description, impact_level, reversibility, reasoning }
   └─ aegion-vscode/src/api/client.ts → createProposal()

4. Backend processes proposal:
   └─ aegion-backend/app/api/v1/proposals.py → create_proposal()
   └─ Assigns governance tier (T0-T3) based on impact
   └─ Emits event to EventStore
   └─ Broadcasts via WebSocket to workspace

5. Dashboard auto-updates:
   └─ aegion-frontend/app/dashboard/proposals/page.tsx polls /proposals
   └─ New proposal appears in the proposals list

6. Organism reflects change:
   └─ WebSocket message → computeSignals.ts → tensionField increases
   └─ 3D visualization: new FloatingNode appears in Brain scene
   └─ Neural pathways glow brighter (flow.frag uConflictShift)

7. Other extensions receive WebSocket broadcast:
   └─ aegion-extension: ProposalCard.svelte shows new proposal in sidebar
   └─ aegion-vscode: ProposalTreeProvider refreshes decision tree
```

---

## 8. Environment Configuration

### Backend (`aegion-backend/.env`)
| Variable | Value | Purpose |
|---|---|---|
| `STORAGE_MODE` | `LOCAL` | File-based storage (no PostgreSQL needed) |
| `AUTH_ADAPTER` | `mock` | Skip real Firebase verification |
| `GRAPH_BACKEND` | `memory` | In-memory knowledge graph |
| `AEGION_ENVIRONMENT` | `development` | Development mode |

### Frontend (`aegion-frontend/.env.local`)
| Variable | Value | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000/api/v1` | Backend API base |
| `NEXT_PUBLIC_FIREBASE_*` | `dummy-*` | Firebase SDK init (mock) |

### Organism (`aegion-organism/.env.local`)
| Variable | Value | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000/api/v1` | Backend API base |
| `NEXT_PUBLIC_FIREBASE_*` | `dummy-*` | Firebase SDK init (mock) |

### Extensions (VS Code settings)
| Setting | Value | Purpose |
|---|---|---|
| `aegion.backendUrl` | `http://localhost:8000` | API endpoint |
| `aegion.wsUrl` | `ws://localhost:8000/ws/extension` | WebSocket endpoint |
| `aegion.localMode` | `true` | Use mock auth |

---

## 9. What Each Component Uniquely Provides

### aegion-backend (The Brain)
- 55 REST API endpoints across 55 route files
- Hexagonal architecture: ports/adapters/services/domain
- Council Kernel with multi-LLM routing (OpenAI, Anthropic, Gemini, etc.)
- Session lifecycle with T0–T3 governance tiers
- Knowledge graph (Neo4j/memory)
- Sandbox execution (Docker isolation)
- 16 middleware layers (security, CORS, rate limiting, etc.)

### aegion-frontend (The Dashboard)
- 13 dashboard sub-pages: council, proposals, cost, risk, memory, models, timeline, settings, tasks, skills, ADRs, warroom, knowledge
- Landing page with Spline 3D hero
- Firebase auth UI (login/signup)
- Admin panel
- Chat interface
- Knowledge graph visualization (2D)

### aegion-organism (The Living Interface)
- 8 immersive 3D scenes (Heart, Brain, Strata, Sentinel, Council, Energy, Nexus, Workspace)
- Custom GLSL shaders (pulse, flow, hologram, scan, strata, orb, energy)
- GPU-instanced particles (SignalParticles)
- Camera rig with scroll-linked keyframes
- LOD controller (auto quality adjustment)
- 13 overlay components (breadcrumbs, minimap, command palette, etc.)
- Zustand state → GPU uniform pipeline

### aegion-extension (Sidebar OS)
- **Svelte webview** with 14 rich components (ProposalCard, ReasoningPanel, MemoryPanel, SettingsPanel, etc.)
- Ghost Text (governance-aware inline completions)
- Telemetry + Intent Predictor (predicts developer intent every 30s)
- Offline Manager (queues requests when disconnected)
- Performance Profiler
- 10 commands with keyboard shortcuts

### aegion-vscode (Command Center)
- **33 webview panels** (Dashboard, ArchonUI, AuditLog, WarRoom, Timeline, Council, Checkpoints, etc.)
- Firebase auth flow (login with email/Google OAuth)
- DiffManager (shows AI-proposed code changes)
- 5 tree view providers (Session, Timeline, Proposal, Risk, Cost)
- Governance status bar
- Model settings UI
- 37+ registered commands

---

## 10. Troubleshooting

| Problem | Solution |
|---|---|
| Backend won't start | Check `aegion-backend/.env` exists. Run from inside `aegion-backend/` directory. |
| CORS error in browser | Verify `cors_config.py` includes your frontend port. Restart backend after changes. |
| Frontend shows "loading..." | Backend not running or `NEXT_PUBLIC_API_URL` wrong in `.env.local` |
| Extension can't connect | Check `aegion.backendUrl` in VS Code settings. Backend must be running on :8000. |
| Port already in use | Kill existing process: `lsof -ti:8000 \| xargs kill` |
| WebSocket keeps reconnecting | Backend may not have WebSocket endpoint registered. Check `/api/v1/ws/` exists. |
| 3D scene blank/black | WebGL may be disabled. Check browser console for Three.js errors. |
| Both extensions conflict | Run in separate VS Code windows, never in the same instance. |
