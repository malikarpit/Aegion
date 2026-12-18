# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `0.5.x-beta` / `main` | Yes |

## Security Architecture & Secrets Hygiene

- **Environment Isolation:** Keep all real credentials (`GOOGLE_API_KEY`, `SUPABASE_*`, `REDIS_URL`, `FIREBASE_*`, `JWT_SECRET`) in local `.env` files, which are excluded by `.gitignore`. Only sanitized `.env.example` / `.env.production.example` templates are committed.
- **Synthetic Test Fixtures:** Patterns matching `sk-*`, `ghp_*`, or PEM headers in `aegion-backend/tests/` (`test_constitution.py`, `test_ai_safety_hardening.py`) are intentional synthetic strings used to verify redaction and DLP guardrails—never live credentials.
- **Sandboxed Tool Execution:** Proposed shell and filesystem actions run inside isolated sandbox policies with explicit network/filesystem constraints and Archon T0–T3 governance approvals.
- **Governance & Secret Scanning:** Automated CI runs Bandit SAST checks on `aegion-backend/app/` and scans repository diffs on every push to `main`.

## Reporting a Vulnerability

Please report suspected security issues privately via **GitHub Security Advisories** (`Security` → `Report a vulnerability` on `malikarpit/Aegion`) rather than opening a public issue. Include affected subsystem (`aegion-backend`, `aegion-frontend`, or `aegion-vscode`), reproduction steps, and impact assessment. Expect an initial response within 72 hours.
