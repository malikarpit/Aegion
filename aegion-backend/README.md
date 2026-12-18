# Aegion Backend

The governed AI development platform — cognitive infrastructure for safe, auditable AI-assisted coding.

## Architecture

- **Database**: PostgreSQL via Supabase (canonical)
- **Graph**: PostgreSQL-backed knowledge graph (`GRAPH_BACKEND=postgres`)
- **Auth**: Firebase Admin (token verification)
- **AI**: Google Generative AI, LangGraph council kernel
- **Observability**: OpenTelemetry, Prometheus, structured logging

## Documentation

- [Runtime Flow & Architecture](docs/runtime-flow.md)
- [Database Model](docs/database-model.md)
- [Database Migration](docs/database-migration.md)
- [Graph Scaling Strategy](docs/graph-scaling-strategy.md)
- [Threat Model](docs/threat-model.md)
- [SOC 2 Control Mapping](docs/soc2-control-mapping.md)
- [Risk Register](docs/risk-register.md)
- [Secure SDLC](docs/secure-sdlc.md)
- [Key Compromise Recovery](docs/key-compromise-recovery.md)
- [Latency Budget](docs/LATENCY_BUDGET.md)

## Getting Started

### Prerequisites
- Python 3.12+
- PostgreSQL (via Supabase or local)
- Redis (optional — for caching and rate limiting)

### Installation

```bash
# Using Poetry (recommended)
poetry install

# Using pip
pip install -r requirements.txt
```

### Database Setup

```bash
# Apply canonical migrations (idempotent)
psql $DATABASE_URL -f migrations/001_core_tables.sql
psql $DATABASE_URL -f migrations/002_application_tables.sql
psql $DATABASE_URL -f migrations/003_memory_rules_tables.sql

# Seed demo data
python scripts/seed.py --dry-run   # Preview
python scripts/seed.py             # Insert
```

### Environment Variables

```bash
# Required
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-service-role-key

# Optional
GRAPH_BACKEND=postgres          # postgres (default) | neo4j
REDIS_URL=redis://localhost:6379
GOOGLE_API_KEY=your-gemini-key
```

### Running the Server

```bash
uvicorn app.main:app --reload --port 8000
```

### Running Tests

```bash
pytest tests/
```

## API

The OpenAPI spec is the single source of truth: [http://localhost:8000/openapi.json](http://localhost:8000/openapi.json)

Interactive docs at [http://localhost:8000/docs](http://localhost:8000/docs).
