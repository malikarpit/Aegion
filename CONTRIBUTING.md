# Contributing to Aegion

Contributions across the **Backend Governance Plane** (`aegion-backend`), **Next.js Control Plane UI** (`aegion-frontend`), and **VS Code Extension** (`aegion-vscode`) are welcome.

## Local Development Verification

1. **Backend (`aegion-backend`, Python 3.12+):**
   ```bash
   cd aegion-backend
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements-dev.txt
   ENVIRONMENT=testing pytest tests/ -q
   ```
2. **Frontend Dashboard (`aegion-frontend`, Node 20/22):**
   ```bash
   cd aegion-frontend
   npm install
   npm test
   npm run build
   ```
3. **VS Code Extension (`aegion-vscode`, Node 20/22):**
   ```bash
   cd aegion-vscode
   npm install
   npm run lint
   npm run compile
   ```

## Pull Request Checklist

- All GitHub Actions workflows (`Backend CI`, `Frontend CI`, `Extension CI`, `Security`) pass cleanly.
- No real `.env` files, API keys, build logs, PDFs, or local scratch artifacts are committed.
- Keep documentation and benchmark numbers aligned with measured outputs.
