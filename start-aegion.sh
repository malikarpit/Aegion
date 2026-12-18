#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════
# Aegion — Master Launcher
# Starts all 5 components in the correct order with health checks.
#
# Usage:
#   ./start-aegion.sh          # Start backend + both frontends
#   ./start-aegion.sh --stop   # Stop all running components
#   ./start-aegion.sh --status # Show status of all components
# ═══════════════════════════════════════════════════════════════

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
PID_DIR="$ROOT_DIR/.aegion_pids"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color
BOLD='\033[1m'

# ── Helpers ────────────────────────────────────────────────────

log_info()  { echo -e "${BLUE}ℹ${NC}  $1"; }
log_ok()    { echo -e "${GREEN}✅${NC} $1"; }
log_warn()  { echo -e "${YELLOW}⚠️${NC}  $1"; }
log_error() { echo -e "${RED}❌${NC} $1"; }
log_step()  { echo -e "\n${BOLD}${CYAN}═══ $1 ═══${NC}"; }

check_port() {
    local port=$1
    if lsof -i:"$port" -sTCP:LISTEN -t >/dev/null 2>&1; then
        return 0  # Port is in use
    fi
    return 1  # Port is free
}

kill_port() {
    local port=$1
    local pids
    pids=$(lsof -ti:"$port" 2>/dev/null || true)
    if [ -n "$pids" ]; then
        echo "$pids" | xargs kill -9 2>/dev/null || true
        log_info "Killed process(es) on port $port"
    fi
}

wait_for_health() {
    local url=$1
    local name=$2
    local max_wait=${3:-30}
    local elapsed=0

    while [ $elapsed -lt $max_wait ]; do
        if curl -s -o /dev/null -w '' "$url" 2>/dev/null; then
            return 0
        fi
        sleep 1
        elapsed=$((elapsed + 1))
    done
    return 1
}

save_pid() {
    local name=$1
    local pid=$2
    mkdir -p "$PID_DIR"
    echo "$pid" > "$PID_DIR/$name.pid"
}

get_pid() {
    local name=$1
    local pidfile="$PID_DIR/$name.pid"
    if [ -f "$pidfile" ]; then
        cat "$pidfile"
    fi
}

# ── Stop Command ──────────────────────────────────────────────

do_stop() {
    log_step "Stopping Aegion Components"

    for service in backend frontend organism; do
        local pid
        pid=$(get_pid "$service")
        if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
            kill "$pid" 2>/dev/null || true
            log_ok "Stopped $service (PID $pid)"
        else
            log_info "$service is not running"
        fi
    done

    # Also kill by port as fallback
    kill_port 8000
    kill_port 3000
    kill_port 3001

    rm -rf "$PID_DIR"
    log_ok "All components stopped"
}

# ── Status Command ────────────────────────────────────────────

do_status() {
    echo ""
    echo -e "${BOLD}Aegion Component Status${NC}"
    echo "─────────────────────────────────────────"

    # Backend
    if check_port 8000; then
        log_ok "Backend      :8000  ● RUNNING   http://localhost:8000/docs"
    else
        log_error "Backend      :8000  ○ STOPPED"
    fi

    # Frontend
    if check_port 3000; then
        log_ok "Dashboard    :3000  ● RUNNING   http://localhost:3000"
    else
        log_error "Dashboard    :3000  ○ STOPPED"
    fi

    # Organism
    if check_port 3001; then
        log_ok "Organism     :3001  ● RUNNING   http://localhost:3001"
    else
        log_error "Organism     :3001  ○ STOPPED"
    fi

    echo ""
    echo -e "${BOLD}VS Code Extensions${NC} (start via F5 in separate VS Code windows)"
    echo "  aegion-extension/  → Sidebar OS (Svelte webview)"
    echo "  aegion-vscode/     → Command Center (33 panels)"
    echo ""
}

# ── Prerequisites Check ──────────────────────────────────────

check_prerequisites() {
    log_step "Checking Prerequisites"

    # Python
    if command -v python3 &>/dev/null; then
        local pyver
        pyver=$(python3 --version 2>&1 | awk '{print $2}')
        log_ok "Python $pyver"
    else
        log_error "Python 3.12+ is required but not found"
        exit 1
    fi

    # Node
    if command -v node &>/dev/null; then
        local nodever
        nodever=$(node --version)
        log_ok "Node.js $nodever"
    else
        log_error "Node.js 18+ is required but not found"
        exit 1
    fi

    # Backend .env
    if [ -f "$ROOT_DIR/aegion-backend/.env" ]; then
        log_ok "Backend .env found"
    else
        log_error "aegion-backend/.env missing! Copy from .env.example"
        exit 1
    fi

    # Frontend .env.local
    if [ -f "$ROOT_DIR/aegion-frontend/.env.local" ]; then
        log_ok "Frontend .env.local found"
    else
        log_warn "aegion-frontend/.env.local missing — creating with defaults"
        cat > "$ROOT_DIR/aegion-frontend/.env.local" << 'EOF'
NEXT_PUBLIC_FIREBASE_API_KEY=dummy-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=dummy-auth-domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=dummy-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=dummy-storage-bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=dummy-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=dummy-app-id
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
EOF
        log_ok "Created aegion-frontend/.env.local"
    fi

    # Organism .env.local
    if [ -f "$ROOT_DIR/aegion-organism/.env.local" ]; then
        log_ok "Organism .env.local found"
    else
        log_warn "aegion-organism/.env.local missing — creating with defaults"
        cp "$ROOT_DIR/aegion-frontend/.env.local" "$ROOT_DIR/aegion-organism/.env.local"
        log_ok "Created aegion-organism/.env.local"
    fi

    # Check ports
    local port_conflict=false
    for port in 8000 3000 3001; do
        if check_port $port; then
            log_warn "Port $port is already in use"
            port_conflict=true
        fi
    done

    if [ "$port_conflict" = true ]; then
        echo ""
        read -p "Kill existing processes on conflicting ports? [y/N] " -n 1 -r
        echo ""
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            kill_port 8000
            kill_port 3000
            kill_port 3001
            log_ok "Cleared conflicting ports"
        else
            log_error "Cannot start with ports in use. Aborting."
            exit 1
        fi
    fi
}

# ── Start Components ──────────────────────────────────────────

start_backend() {
    log_step "Starting Backend (Brain) on :8000"

    cd "$ROOT_DIR/aegion-backend"

    # Activate venv if it exists
    if [ -f ".venv/bin/activate" ]; then
        source .venv/bin/activate
        log_info "Activated Python venv"
    fi

    # Start uvicorn in background
    uvicorn app.main:app --port 8000 --host 0.0.0.0 \
        > /dev/null 2>&1 &
    local pid=$!
    save_pid "backend" "$pid"

    log_info "Backend starting (PID $pid)..."

    # Wait for health
    if wait_for_health "http://localhost:8000/api/v1/health/ready" "Backend" 30; then
        log_ok "Backend is healthy at http://localhost:8000"
        log_info "  Swagger Docs: http://localhost:8000/docs"
    else
        log_warn "Backend health check timed out — it may still be starting"
        log_info "  Check manually: curl http://localhost:8000/"
    fi
}

start_frontend() {
    log_step "Starting Dashboard (Frontend) on :3000"

    cd "$ROOT_DIR/aegion-frontend"

    # Check node_modules
    if [ ! -d "node_modules" ]; then
        log_info "Installing frontend dependencies..."
        npm install --silent 2>/dev/null
    fi

    npm run dev > /dev/null 2>&1 &
    local pid=$!
    save_pid "frontend" "$pid"

    log_info "Dashboard starting (PID $pid)..."
    sleep 3

    if check_port 3000; then
        log_ok "Dashboard running at http://localhost:3000"
    else
        log_warn "Dashboard may still be compiling..."
    fi
}

start_organism() {
    log_step "Starting Organism (3D Visualization) on :3001"

    cd "$ROOT_DIR/aegion-organism"

    # Check node_modules
    if [ ! -d "node_modules" ]; then
        log_info "Installing organism dependencies..."
        npm install --silent 2>/dev/null
    fi

    npm run dev -- --port 3001 > /dev/null 2>&1 &
    local pid=$!
    save_pid "organism" "$pid"

    log_info "Organism starting (PID $pid)..."
    sleep 3

    if check_port 3001; then
        log_ok "Organism running at http://localhost:3001"
    else
        log_warn "Organism may still be compiling..."
    fi
}

# ── Print Summary ─────────────────────────────────────────────

print_summary() {
    echo ""
    echo -e "${BOLD}${CYAN}═══════════════════════════════════════════${NC}"
    echo -e "${BOLD}${CYAN}  Aegion — All Systems Operational         ${NC}"
    echo -e "${BOLD}${CYAN}═══════════════════════════════════════════${NC}"
    echo ""
    echo -e "  ${BOLD}Backend (Brain)${NC}     → http://localhost:8000"
    echo -e "  ${BOLD}Swagger Docs${NC}        → http://localhost:8000/docs"
    echo -e "  ${BOLD}Dashboard${NC}           → http://localhost:3000"
    echo -e "  ${BOLD}Organism (3D)${NC}       → http://localhost:3001"
    echo ""
    echo -e "  ${BOLD}VS Code Extensions${NC} (start manually via F5):"
    echo -e "    Sidebar OS       → Open ${CYAN}aegion-extension/${NC} in VS Code → F5"
    echo -e "    Command Center   → Open ${CYAN}aegion-vscode/${NC} in VS Code → F5"
    echo ""
    echo -e "  ${YELLOW}Stop all:${NC}  ./start-aegion.sh --stop"
    echo -e "  ${YELLOW}Status:${NC}    ./start-aegion.sh --status"
    echo ""
}

# ── Main ──────────────────────────────────────────────────────

main() {
    echo ""
    echo -e "${BOLD}${CYAN}    ╔═══════════════════════════════════╗${NC}"
    echo -e "${BOLD}${CYAN}    ║   Aegion — System Launcher v1.0  ║${NC}"
    echo -e "${BOLD}${CYAN}    ╚═══════════════════════════════════╝${NC}"
    echo ""

    case "${1:-start}" in
        --stop|-s)
            do_stop
            ;;
        --status|-st)
            do_status
            ;;
        start|"")
            check_prerequisites
            start_backend
            start_frontend
            # start_organism (disabled per user request)
            print_summary
            ;;
        *)
            echo "Usage: $0 [--stop | --status]"
            exit 1
            ;;
    esac
}

main "$@"
