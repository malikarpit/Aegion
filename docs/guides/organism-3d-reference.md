# Aegion Organism — System Documentation

> Complete reference for the Aegion Organism 3D cognitive interface.
> Generated: April 2026 | Version: 1.0.0

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Component API Reference](#component-api-reference)
3. [Scene Reference](#scene-reference)
4. [Shader Uniform Contracts](#shader-uniform-contracts)
5. [Visual Computation Layer (VCL)](#visual-computation-layer)
6. [Event Bus & Signal Model](#event-bus--signal-model)
7. [Quality Tier Behavior](#quality-tier-behavior)
8. [Keyboard Shortcuts](#keyboard-shortcuts)
9. [Performance Budget](#performance-budget)
10. [Accessibility](#accessibility)
11. [Backend Contracts](#backend-contracts)

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────┐
│                     Next.js App Shell                     │
│  page.tsx → OrganismCanvas + Overlay Components          │
├──────────────────────────────────────────────────────────┤
│                    @react-three/fiber                     │
│  ┌─────────┐  ┌─────────┐  ┌──────────┐  ┌───────────┐ │
│  │CameraRig│  │CursorPrb│  │LODControl│  │SceneMgr   │ │
│  └─────────┘  └─────────┘  └──────────┘  └───────────┘ │
│                                                          │
│  ┌─ Scenes ─────────────────────────────────────────┐   │
│  │ HeartScene │ BrainScene │ StrataScene │ Sentinel  │   │
│  │ CouncilScene │ EnergyScene │ NexusScene │ Work    │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─ Core ───────────────────────────────────────────┐   │
│  │ PulsatingCore │ FloatingNodes │ NeuralPathways    │   │
│  │ AmbientField │ SignalParticles │ GhostNodes       │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─ Shaders (GLSL) ────────────────────────────────┐   │
│  │ pulse.vert/frag │ flow.vert/frag │ hologram.frag │   │
│  │ scan.frag │ strata.frag │ orb.frag │ energy.*    │   │
│  │ noise.glsl (shared)                               │   │
│  └──────────────────────────────────────────────────┘   │
├──────────────────────────────────────────────────────────┤
│  ┌─ State Layer (Zustand) ──────────────────────────┐   │
│  │ visualState.ts │ uniformMapper.ts │ computeSignals│   │
│  │ safeShader.ts │ math.ts                           │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─ Overlay (DOM) ──────────────────────────────────┐   │
│  │ Breadcrumbs │ MiniMap │ DetailPanel │ ContextMenu │   │
│  │ CommandPalette │ WorkspaceOverlay │ StateNarrative│   │
│  │ CursorOverlay │ SceneTransition │ SceneLoader     │   │
│  │ AmbientToggle │ ResetViewButton │ DisconnectBanner│   │
│  │ AccessibilityProvider │ FPSMonitor                │   │
│  └──────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────┘
```

### Data Flow

```
Backend WebSocket → Raw State → computeSignals.ts → Semantic Signals
→ uniformMapper.ts → UniformPack → GPU Shaders (per frame)
```

---

## Component API Reference

### Core 3D Components

| Component | File | Props | Description |
|-----------|------|-------|-------------|
| `PulsatingCore` | `core/PulsatingCore.tsx` | — | Central heart sphere. Pulse.vert/frag driven. |
| `FloatingNodes` | `core/FloatingNodes.tsx` | `nodes?: NodeData[]` | InstancedMesh decision nodes. Exports `hoveredNodeId`, `hoveredNodeConnections`. |
| `NeuralPathways` | `core/NeuralPathways.tsx` | `nodes?: NodeData[]` | Shader-driven tube geometries with flow animation. Path illumination on hover. |
| `AmbientField` | `core/AmbientField.tsx` | — | Background particle cloud. Quality-adaptive. |
| `SignalParticles` | `core/SignalParticles.tsx` | `count?, pattern, color, radius, speed, burstIntensity` | GPU-instanced particles. Patterns: ambient, burst, flow, scatter, rise. |
| `GhostNodes` | `core/GhostNodes.tsx` | `predictions?: PredictedDecision[]` | Predictive wireframe nodes with probability halos. |

### Infrastructure Components

| Component | File | Props | Description |
|-----------|------|-------|-------------|
| `CameraRig` | `CameraRig.tsx` | — | Scroll-linked keyframe camera. Modes: explore/focus/work. |
| `CursorProbe` | `CursorProbe.tsx` | — | Raycaster interaction system. Hover/click/double-click/right-click. |
| `LODController` | `OrganismCanvas.tsx` | — | FPS-based quality auto-adjustment. Rolling average with cooldown. |
| `StateSimulator` | `StateSimulator.tsx` | — | Dev-mode mock data generator. Simulates backend signals. |
| `Canvas2DFallback` | `Canvas2DFallback.tsx` | — | 2D fallback when WebGL is unavailable. |

### Overlay Components

| Component | File | Description |
|-----------|------|-------------|
| `Breadcrumbs` | `overlay/Breadcrumbs.tsx` | Scene navigation trail. |
| `MiniMap` | `overlay/MiniMap.tsx` | Radar-style scene overview. |
| `DetailPanel` | `overlay/DetailPanel.tsx` | Focused node detail inspector. |
| `ContextMenu` | `overlay/ContextMenu.tsx` | Right-click context actions. |
| `CommandPalette` | `overlay/CommandPalette.tsx` | Cmd+K fuzzy command search. |
| `WorkspaceOverlay` | `overlay/WorkspaceOverlay.tsx` | Work mode task interface. |
| `StateNarrative` | `page.tsx` (inline) | Emotional state narrative text. |
| `CursorOverlay` | `overlay/CursorOverlay.tsx` | Custom cursor (idle/hover/scanning). |
| `SceneTransition` | `overlay/SceneTransition.tsx` | Cross-fade between scenes. |
| `SceneLoader` | `overlay/SceneLoader.tsx` | Loading indicator during scene switch. |
| `AccessibilityProvider` | `overlay/AccessibilityProvider.tsx` | Reduced motion, screen reader, skip links. |
| `FPSMonitor` | `overlay/AccessibilityProvider.tsx` | Dev FPS counter. |
| `AmbientToggle` | `overlay/AmbientToggle.tsx` | Toggle ambient sounds/particles. |
| `ResetViewButton` | `overlay/ResetViewButton.tsx` | Reset camera to default position. |
| `DisconnectBanner` | `overlay/DisconnectBanner.tsx` | WebSocket disconnect notification. |

---

## Scene Reference

| Scene | Route | Metaphor | Key Visuals |
|-------|-------|----------|-------------|
| **Heart** | `/` | Living Core | Pulsating sphere, governance rings, scroll content panels, organ teasers |
| **Brain** | `/architecture` | Cortex | Floating decision nodes, neural pathways, holographic grid, ghost nodes, multi-scale zoom |
| **Strata** | `/memory` | Geological Time | Strata layers, memory nodes, temporal threads, crystallization particles, scroll time-travel |
| **Sentinel** | `/sentinel` | Immune System | Scanner core, scan rings, risk zones, scan beam, alert ripple torus |
| **Council** | `/council` | Deliberation | Council member orbs, voting beams, deliberation ring |
| **Energy** | `/energy` | Metabolism | Energy core, flow streams, capacity rings |
| **Nexus** | `/nexus` | Web | Collaboration web, connection tubes, presence indicators |
| **Workspace** | `/workspace` | Workbench | Minimal task-focused view, reduced particles |

---

## Shader Uniform Contracts

### pulse.vert / pulse.frag (Heart Core)

| Uniform | Type | Range | Description |
|---------|------|-------|-------------|
| `uTime` | float | 0→∞ | Animation clock |
| `uPulse` | float | 0–1 | Heartbeat intensity |
| `uTension` | float | 0–1 | System stress level |
| `uCoherence` | float | 0–1 | System alignment quality |
| `uDampening` | float | 0–1 | Mode-based visual reduction |
| `uBrightness` | float | 0–1 | Overall brightness multiplier |
| `uDistortion` | float | 0–1 | Surface displacement scale |
| `uEventPosition` | vec3 | world | Positional event ripple origin |
| `uEventRadius` | float | 0→∞ | Positional event ripple radius |

### flow.vert / flow.frag (Neural Pathways)

| Uniform | Type | Range | Description |
|---------|------|-------|-------------|
| `uTime` | float | 0→∞ | Animation clock |
| `uSignalSpeed` | float | 0–2 | Dash flow speed |
| `uConflictShift` | float | 0–1 | Color shift toward coral |
| `uGlowIntensity` | float | 0–1 | Base glow brightness |
| `uDampening` | float | 0–1 | Mode dampening |
| `uHighlight` | float | 0–1 | Path illumination boost (hover) |

### hologram.frag (Brain Grid)

| Uniform | Type | Range | Description |
|---------|------|-------|-------------|
| `uTime` | float | 0→∞ | Animation clock |
| `uGridOpacity` | float | 0–0.1 | Grid line opacity |
| `uDampening` | float | 0–1 | Mode dampening |
| `uScanLine` | float | 0–1 | Scan line animation speed |

### scan.frag (Sentinel)

| Uniform | Type | Range | Description |
|---------|------|-------|-------------|
| `uTime` | float | 0→∞ | Animation clock |
| `uTension` | float | 0–1 | System stress |
| `uScanSpeed` | float | 0–2 | Ring expansion speed |
| `uDampening` | float | 0–1 | Mode dampening |
| `uEventPosition` | vec3 | world | Positional event ripple origin |
| `uEventRadius` | float | 0→∞ | Positional event ripple radius |

### strata.frag (Memory Layers)

| Uniform | Type | Range | Description |
|---------|------|-------|-------------|
| `uTime` | float | 0→∞ | Animation clock |
| `uLayerDepth` | float | 0–1 | Depth normalization (1 = recent) |
| `uAgeFade` | float | 0–1 | Age-based opacity reduction |
| `uCrystallization` | float | 0–1 | Layer crystal pattern intensity |
| `uDampening` | float | 0–1 | Mode dampening |
| `uTension` | float | 0–1 | System stress |

### orb.frag (Council Members)

| Uniform | Type | Range | Description |
|---------|------|-------|-------------|
| `uTime` | float | 0→∞ | Animation clock |
| `uGlow` | float | 0–1 | Orb glow intensity |
| `uDampening` | float | 0–1 | Mode dampening |

### energy.vert / energy.frag (Energy Core)

| Uniform | Type | Range | Description |
|---------|------|-------|-------------|
| `uTime` | float | 0→∞ | Animation clock |
| `uFlowSpeed` | float | 0–2 | Energy flow rate |
| `uCapacity` | float | 0–1 | System capacity level |
| `uDampening` | float | 0–1 | Mode dampening |

### noise.glsl (Shared Utility)

Provides: `snoise3(vec3)`, `fbm(vec3)` — used by strata.frag and pulse.vert for organic noise patterns.

---

## Visual Computation Layer

### Signal Model

```typescript
type SemanticSignals = {
  tensionField: number;    // 0–1: system stress
  coherenceField: number;  // 0–1: alignment quality
  flowField: number;       // 0–1: throughput rate
  entropyField: number;    // 0–1: disorder level
  events: {
    pulseFlash: number;    // 0–1: heartbeat spike
    alertFlash: number;    // 0–1: alert event
    decisionFlash: number; // 0–1: new decision made
  };
};
```

### Transformation Pipeline

```
Raw Backend State
    ↓ computeSignals.ts
Semantic Signals (tensionField, coherenceField, flowField, ...)
    ↓ buildUniformPack()
UniformPack { core, mode, camera }
    ↓ derive*Uniforms()
Scene-Specific Uniforms → GPU Shaders
```

### Mode System

| Mode | Description | Visual Effect |
|------|-------------|---------------|
| `explore` | Default navigation | Full visual fidelity |
| `focus` | Single-node inspection | Camera locks to node, UI minimizes |
| `work` | Task execution | `frameloop="demand"`, 80% dampening, minimal particles |

---

## Quality Tier Behavior

| Tier | FPS Threshold | Particle Count | Post-Processing | Geometry Detail |
|------|---------------|----------------|-----------------|-----------------|
| `ultra` | > 55 | 300 | Bloom + SSAO | Full |
| `high` | 45–55 | 200 | Bloom only | Full |
| `medium` | 30–45 | 120 | None | Reduced |
| `low` | < 30 | 60 | None | Minimal |

LODController adjusts tier automatically with 2-second cooldown to prevent oscillation.

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `1–7` | Switch scene (Heart, Brain, Strata, Sentinel, Council, Energy, Nexus) |
| `Cmd+K` / `Ctrl+K` | Open command palette |
| `Escape` | Close panel / Exit focus mode |
| `M` | Toggle mode (explore → focus → work) |
| `R` | Reset camera to default position |
| `A` | Toggle ambient particles |
| `Tab` | Skip to main content (a11y) |

---

## Performance Budget

| Metric | Target | Method |
|--------|--------|--------|
| FPS | ≥ 60 on high, ≥ 30 on low | LODController auto-adjustment |
| First Paint | < 2s | Dynamic imports, SSR disabled for Canvas |
| Bundle Size | < 500KB JS | Tree-shaking, shader text imports |
| Draw Calls | < 20 per frame | InstancedMesh for particles + nodes |
| Memory | < 150MB GPU | Geometry reuse, no texture uploads |

---

## Accessibility

| Feature | Implementation |
|---------|---------------|
| Reduced Motion | `prefers-reduced-motion` media query → disables animations |
| Screen Reader | Live region announcements for state changes |
| Skip Links | "Skip to content" link for keyboard navigation |
| Semantic HTML | ARIA landmarks on all overlay sections |
| Color Contrast | All text meets WCAG 2.1 AA (4.5:1 minimum) |
| Keyboard Navigation | Full keyboard support for all interactive elements |

---

## Backend Contracts

### WebSocket: System State

```
ws://host/ws/organism
→ JSON payload every 100ms:
{
  "cpu": 0.65,
  "memory": 0.72,
  "errors": 3,
  "throughput": 1240,
  "latency_p99": 42,
  "active_tasks": 8,
  "decisions_pending": 2,
  "risk_alerts": 1
}
```

### REST: Predictions (Future)

```
GET /api/predictions → PredictedDecision[]
{
  "id": "ghost-001",
  "label": "Auto-scale DB replicas",
  "position": [8, 6, 4],
  "confidence": 0.85,
  "category": "scaling"
}
```

### REST: Organism Profile (Future)

```
GET /api/organism/profile → OrganismProfile
{
  "orgId": "aegion-demo",
  "praxisWeight": 0.8,
  "brainDensity": 1.2,
  "nexusSpread": 1.0,
  "sentinelVigilance": 1.5,
  "chronosDepth": 1.1,
  "visualQuality": 1.0
}
```
