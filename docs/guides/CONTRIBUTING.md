# Contributing to Aegion

Thank you for considering contributing to **Aegion — Cognitive Sidebar OS**! This document provides guidelines and conventions for contributing to the project.

## Table of Contents

- [Development Setup](#development-setup)
- [Architecture Overview](#architecture-overview)
- [Code Style](#code-style)
- [Branch & Commit Conventions](#branch--commit-conventions)
- [Testing](#testing)
- [Submitting Changes](#submitting-changes)

---

## Development Setup

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- **VS Code** ≥ 1.96.0

### Getting Started

```bash
# Clone the repository
git clone https://github.com/aegion-dev/aegion.git
cd aegion/aegion-extension

# Install dependencies
npm install

# Build the extension
npm run build

# Watch mode (auto-rebuild on changes)
npm run watch

# Build the webview (Svelte)
cd webview && npm run dev
```

### Running the Extension

1. Open the `aegion-extension` folder in VS Code
2. Press `F5` to launch the Extension Development Host
3. The Aegion sidebar should appear in the activity bar

---

## Architecture Overview

```
aegion-extension/
├── src/                    # Extension host (TypeScript)
│   ├── api/                # REST client, WebSocket, priority queue, offline manager
│   ├── auth/               # JWT auth + mock auth for local dev
│   ├── commands/           # VS Code command registrations
│   ├── context/            # Editor context extraction (import-based)
│   ├── ghost/              # Ghost text inline suggestions
│   ├── hover/              # Hover provenance provider
│   ├── offline/            # 3-state connection manager
│   ├── providers/          # Sidebar, tree views, status bar
│   ├── session/            # Session lifecycle manager + store
│   ├── telemetry/          # Event collector, intent predictor, profiler
│   └── types/              # Shared TypeScript type contracts
├── webview/                # Sidebar UI (Svelte 5 + Vite)
│   ├── components/         # Svelte components (ReasoningCard, ProposalCard, etc.)
│   ├── stores/             # Svelte 5 runes-based state ($state, $derived)
│   ├── lib/                # Utilities (vscode-api bridge, theme detection)
│   └── styles/             # Global CSS + design tokens
├── tests/                  # Test suites
│   ├── api/                # Priority queue, channel router, offline manager
│   ├── auth/               # Auth manager
│   ├── context/            # Context provider
│   ├── session/            # Session manager
│   ├── telemetry/          # Event collector, intent predictor, profiler
│   ├── types/              # Type contracts
│   ├── integration/        # Full activation tests
│   └── e2e/                # WebdriverIO sidebar tests
└── media/                  # SVG icons and assets
```

### Key Design Principles

1. **Control-plane separation**: All sensitive operations (API keys, JWT) are proxied via the extension host. The webview NEVER has direct access to secrets.
2. **Multiplexed WebSocket**: A single WS connection carries all channels (`ai:reasoning`, `governance:proposal`, `session:lifecycle`, etc.) via a channel router.
3. **3-lane priority queue**: Critical messages (governance alerts) are processed immediately; high-priority (reasoning) are processed before low-priority (telemetry).
4. **Svelte 5 runes**: State management uses `$state` and `$derived` for fine-grained reactivity without stores boilerplate.
5. **VS Code theme bridge**: All colors derive from VS Code CSS variables, ensuring native appearance in any theme (dark, light, high-contrast).

---

## Code Style

### TypeScript

- **Strict mode**: `strict: true` in tsconfig
- **No `any`**: Use proper types or `unknown` with type guards
- **Imports**: Use `import type` for type-only imports
- **Naming**: `PascalCase` for classes/interfaces, `camelCase` for functions/variables
- **File naming**: `kebab-case.ts` for all source files

### Svelte

- **Svelte 5 syntax**: Use `$state()`, `$derived()`, `$props()` — no legacy `$:` or `let:` patterns
- **Component files**: `PascalCase.svelte`
- **Scoped styles**: All styles must be scoped within `<style>` tags
- **CSS variables**: Reference design tokens from `global.css`, never hardcode colors

### CSS

- **Design tokens**: All spacing, typography, and colors use CSS custom properties
- **Glass card system**: Use `--glass-bg`, `--glass-border` for card surfaces
- **Animations**: Use `--transition-fast` (150ms) and `--transition-base` (250ms)

---

## Branch & Commit Conventions

### Branches

```
feature/short-description    # New features
fix/issue-description        # Bug fixes
refactor/component-name      # Refactoring
test/test-suite-name         # Test additions
docs/section-name            # Documentation
```

### Commits

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(sidebar): add collapsible reasoning cards
fix(ws): handle reconnection with queue flush
test(session): add session-manager unit tests
docs: add CONTRIBUTING.md
refactor(store): migrate to Svelte 5 runes
```

---

## Testing

### Running Tests

```bash
# All unit tests
npm test

# Unit tests in watch mode
npm run test:watch

# Integration tests (requires VS Code)
npm run test:integration

# E2E tests (requires WebdriverIO setup)
npm run test:e2e

# Type checking
npm run typecheck
```

### Writing Tests

- **Unit tests**: Use `vitest`, mock `vscode` module, test pure logic
- **Integration tests**: Use `@vscode/test-electron`, test activation + wiring
- **E2E tests**: Use WebdriverIO + `wdio-vscode-service`, test webview UI

### Test File Location

Tests mirror the source structure:

```
src/session/session-manager.ts  →  tests/session/session-manager.test.ts
src/api/offline-manager.ts      →  tests/api/offline-manager.test.ts
```

---

## Submitting Changes

1. **Fork** the repository
2. **Create a branch** from `main` using the naming convention above
3. **Make your changes** with proper tests
4. **Run the full test suite**: `npm test`
5. **Run type checking**: `npm run typecheck`
6. **Submit a PR** with a clear description of what changed and why

### PR Checklist

- [ ] Code compiles without errors (`npm run typecheck`)
- [ ] All existing tests pass (`npm test`)
- [ ] New code has corresponding tests
- [ ] CSS uses design tokens, not hardcoded values
- [ ] No `console.log` in production code (use `console.log` with `[Aegion]` prefix for debug)
- [ ] Commit messages follow conventional commits

---

## Questions?

Open an issue or start a discussion on the repository. We appreciate all contributions!
