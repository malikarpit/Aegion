/* Aegion v9 — Single-Source Reactive Control Plane & Live Link Graph
   Archon Matrix <-> Orbital Council <-> Tier-Aware FrugalGPT Router <-> SHA-256 Merkle Vault */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =========================================================================
     UNIFIED REACTIVE STATE
     ========================================================================= */
  const STATE = {
    imp: "cross_module",
    rev: "moderate",
    frozen: false,
    syncTier: true,
    comp: 42,
    cachePct: 35,
    volK: 100,
    outTok: 500,
    selectedLeaf: 2,
    tamperedLeaf: null,
  };

  const IMPACTS = ["trivial", "local", "cross_module", "system_wide", "external"];
  const REVS = ["trivial", "easy", "moderate", "difficult", "irreversible"];

  function calculateTier(impact, rev) {
    if (impact === "trivial" && (rev === "trivial" || rev === "easy")) return "T0";
    if ((impact === "trivial" || impact === "local") && ["trivial", "easy", "moderate"].includes(rev)) return "T1";
    if ((impact === "local" || impact === "cross_module") && rev !== "irreversible") return "T2";
    return "T3";
  }

  const TIER_INFO = {
    T0: {
      title: "T0 · Auto-Approved", color: "#047857", agents: ["qa"], quorum: "1 agent (QA)",
      note: "Trivial & easily reversible: automated policy pass with single QA verification.",
      tokenMult: 1.0, minComp: 8, maxTierCap: "t1", floorT3: 0, floorT4: 0,
    },
    T1: {
      title: "T1 · User-Approved", color: "#0369a1", agents: ["arch", "qa"], quorum: "2 agents (Arch + QA)",
      note: "Local scope: user confirmation required with Architect + QA advisory checks.",
      tokenMult: 1.35, minComp: 24, maxTierCap: "t2", floorT3: 0, floorT4: 0,
    },
    T2: {
      title: "T2 · Architect-Approved", color: "#4338ca", agents: ["arch", "sec", "qa"], quorum: "3 agents (Full Council)",
      note: "Cross-module impact: full LangGraph council deliberation + invariant checks.",
      tokenMult: 1.75, minComp: 42, maxTierCap: "t4", floorT3: 6, floorT4: 2,
    },
    T3: {
      title: "T3 · Team-Approved", color: "#be123c", agents: ["arch", "sec", "qa"], quorum: "3 agents + Human Quorum",
      note: "System-wide, external, or irreversible: team quorum + Merkle-anchored evidence required.",
      tokenMult: 2.25, minComp: 74, maxTierCap: "t4", floorT3: 22, floorT4: 12,
    },
  };

  const PRESETS = {
    typo:  { imp: "trivial", rev: "trivial", comp: 12, cachePct: 55 },
    local: { imp: "local", rev: "easy", comp: 28, cachePct: 40 },
    auth:  { imp: "cross_module", rev: "moderate", comp: 42, cachePct: 35 },
    db:    { imp: "system_wide", rev: "irreversible", comp: 82, cachePct: 15 },
  };

  // Exact model_router.py per-1M token pricing (input, output)
  const TIER_PRICE = {
    cache: { in: 0.0,  out: 0.0 },
    t1:    { in: 0.08, out: 0.30 }, // Blend: Ollama ($0) + gpt-4.1-nano/gemini-2.0-flash ($0.10/$0.40)
    t2:    { in: 0.32, out: 1.30 }, // Blend: deepseek-chat ($0.27/$1.10) + gpt-4.1-mini ($0.40/$1.60)
    t3:    { in: 2.00, out: 8.00 }, // gpt-4.1 ($2/$8) frontier baseline
    t4:    { in: 1.55, out: 6.20 }, // Blend: o4-mini ($1.10/$4.40) + o3 ($2/$8)
  };

  const costPer1kCalls = (tier, outTokens, mult) => {
    const p = TIER_PRICE[tier];
    const inTokens = 1000 * mult;
    const oTokens = outTokens * mult;
    return (inTokens * p.in + oTokens * p.out) / 1000;
  };

  function pulseLinkNode(id) {
    const el = $(id);
    if (!el) return;
    el.classList.remove("is-pulse");
    void el.offsetWidth;
    el.classList.add("is-pulse");
    setTimeout(() => el.classList.remove("is-pulse"), 260);
  }

  function computeRouterMetrics(tier, info) {
    if (STATE.frozen) {
      return {
        pCache: 0, pT1: 0, pT2: 0, pT3: 0, pT4: 0,
        routedCost: 0, frontierCost: 0, savedPct: 100,
        topTier: "BLOCKED", effComp: 0, mult: 0,
      };
    }
    const effComp = STATE.syncTier ? Math.max(STATE.comp, info.minComp) : STATE.comp;
    const mult = STATE.syncTier ? info.tokenMult : 1.0;
    const cachePct = STATE.cachePct;
    const rem = 100 - cachePct;

    let t4Share = effComp > 70 ? Math.min(28, Math.round((effComp - 65) * 0.6)) : effComp > 40 ? 3 : 0;
    let t3Share = effComp > 55 ? Math.round((effComp - 40) * 0.65) : Math.max(2, Math.round(effComp * 0.12));
    let t2Share = Math.max(6, Math.round(effComp * 0.45));

    if (STATE.syncTier) {
      if (info.maxTierCap === "t1") { t2Share = Math.min(t2Share, 10); t3Share = 0; t4Share = 0; }
      else if (info.maxTierCap === "t2") { t3Share = 0; t4Share = 0; }
      else {
        t3Share = Math.max(t3Share, info.floorT3);
        t4Share = Math.max(t4Share, info.floorT4);
      }
    }

    const rawSum = t2Share + t3Share + t4Share;
    const scale = rawSum > 88 ? 88 / rawSum : 1;
    const pT4 = Math.round((rem * t4Share * scale) / 100);
    const pT3 = Math.round((rem * t3Share * scale) / 100);
    const pT2 = Math.round((rem * t2Share * scale) / 100);
    const pT1 = Math.max(0, rem - pT2 - pT3 - pT4);

    // Compare routed multi-tier spend against naive all-frontier (gpt-4.1) using identical council token load
    const frontierCost = STATE.volK * costPer1kCalls("t3", STATE.outTok, mult);
    const routedCost =
      STATE.volK *
      ((cachePct * costPer1kCalls("cache", STATE.outTok, mult) +
        pT1 * costPer1kCalls("t1", STATE.outTok, mult) +
        pT2 * costPer1kCalls("t2", STATE.outTok, mult) +
        pT3 * costPer1kCalls("t3", STATE.outTok, mult) +
        pT4 * costPer1kCalls("t4", STATE.outTok, mult)) / 100);
    const savedPct = frontierCost > 0 ? Math.max(0, Math.round((1 - routedCost / frontierCost) * 100)) : 0;
    const topTier = pT4 > 0 ? "T4·Reason" : pT3 > 0 ? "T3·Frontier" : pT2 > 0 ? "T2·Std" : pT1 > 0 ? "T1·Budget" : "Cache";

    return { pCache: cachePct, pT1, pT2, pT3, pT4, routedCost, frontierCost, savedPct, topTier, effComp, mult };
  }

  let latestMetrics = null;

  function renderArchon(tier, info) {
    const mx = $("archonMatrix");
    mx.innerHTML = "";
    IMPACTS.forEach((imp) => {
      REVS.forEach((rev) => {
        const cellTier = calculateTier(imp, rev);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `mx-cell mx-${cellTier.toLowerCase()}`;
        if (imp === STATE.imp && rev === STATE.rev) btn.classList.add("is-sel");
        btn.textContent = cellTier;
        btn.setAttribute("role", "gridcell");
        btn.setAttribute("aria-label", `${imp} x ${rev} = ${cellTier}`);
        btn.addEventListener("click", () => {
          STATE.imp = imp;
          STATE.rev = rev;
          document.querySelectorAll(".p-btn").forEach((x) => x.classList.remove("is-active"));
          renderAll();
        });
        mx.appendChild(btn);
      });
    });

    const col = STATE.frozen ? "#be123c" : info.color;
    $("tierTitle").textContent = STATE.frozen ? "FROZEN · All Mutations Blocked" : info.title;
    $("tierMeta").textContent = `${STATE.imp.toUpperCase()} × ${STATE.rev.toUpperCase()} · ${STATE.frozen ? "gates.py:76 activate_freeze()" : info.quorum}`;
    $("hubTierTxt").textContent = STATE.frozen ? "LOCK" : tier;
    $("hubSubTxt").textContent = STATE.frozen ? "FREEZE MODE" : "ARCHON GATE";
    $("hubPoly").setAttribute("stroke", col);
    $("hubPulseRing").setAttribute("stroke", col);
    $("hubPulseRing").style.display = STATE.frozen ? "none" : "inline";

    ["arch", "sec", "qa"].forEach((k) => {
      const active = !STATE.frozen && info.agents.includes(k);
      const arc = $(`arc-${k}`);
      arc.setAttribute("stroke-opacity", active ? "1" : "0.14");
      arc.classList.toggle("is-active", active);
      $(`node-${k}`).setAttribute("opacity", active ? "1" : "0.3");
    });

    const auditWarn = STATE.tamperedLeaf !== null ? " [⚠ MERKLE MISMATCH — Audit root compromised!]" : "";
    $("councilPolicyNote").textContent = (STATE.frozen
      ? "FREEZE ACTIVE: ArchonGates._freeze_mode = True — all decision persistence blocked and LLM routing halted (gates.py:76-90)."
      : info.note) + auditWarn;
  }

  function renderRouter(tier, info, m) {
    $("slComp").value = String(STATE.comp);
    $("slCache").value = String(STATE.cachePct);
    $("slVol").value = String(STATE.volK);
    $("slOutTok").value = String(STATE.outTok);

    $("lblComp").textContent = `${STATE.comp} / 100${STATE.syncTier && !STATE.frozen && m.effComp > STATE.comp ? ` (floor ${m.effComp})` : ""}`;
    $("lblCache").textContent = `${STATE.cachePct}%`;
    $("lblVol").textContent = `${STATE.volK}k`;
    $("lblOutTok").textContent = `${STATE.outTok} tok`;
    $("rInVol").textContent = STATE.frozen ? "0 req (FROZEN)" : `${(STATE.volK * 1000).toLocaleString()} req / mo`;

    $("syncTierBtn").setAttribute("aria-pressed", String(STATE.syncTier));
    $("syncTierBtn").textContent = `Sync to Archon Tier: ${STATE.syncTier ? "ON" : "OFF"}`;

    $("routerTierStatus").innerHTML = STATE.frozen
      ? `Active policy: <strong style="color:#be123c">FREEZE (0 requests dispatched)</strong>`
      : STATE.syncTier
        ? `Active policy: <strong>${tier} (${info.quorum} · ${info.tokenMult.toFixed(2)}× council tokens)</strong>`
        : `Active policy: <strong>Manual override (1.00× base tokens)</strong>`;

    const annualSave = Math.max(0, Math.round((m.frontierCost - m.routedCost) * 12));
    $("routerAnnualSave").innerHTML = STATE.frozen
      ? `Projected annual savings: <strong>Mutations halted</strong>`
      : `Est. annual savings: <strong>$${annualSave.toLocaleString()} / yr</strong>`;

    const setFlow = (key, pct) => {
      $(`pct-${key}`).textContent = `${pct}%`;
      $(`flow-${key}`).setAttribute("stroke-width", String(Math.max(1.2, (pct / 100) * 18).toFixed(1)));
      const pulse = $(`pulse-${key}`);
      if (pulse) {
        pulse.style.opacity = pct > 0 ? "0.95" : "0";
        pulse.style.setProperty("--dur", `${Math.max(0.75, 2.8 - (pct / 100) * 1.9).toFixed(2)}s`);
      }
    };
    setFlow("cache", m.pCache);
    setFlow("t1", m.pT1);
    setFlow("t2", m.pT2);
    setFlow("t3", m.pT3);
    setFlow("t4", m.pT4);

    $("rSavingsPct").textContent = STATE.frozen ? "HALTED" : `${m.savedPct}% saved`;
    $("rCascadeCost").textContent = STATE.frozen ? "Routed: $0 / mo" : `Routed: $${Math.round(m.routedCost).toLocaleString()} / mo`;
    $("rFrontierCost").textContent = STATE.frozen ? "Freeze mode active" : `All-frontier: $${Math.round(m.frontierCost).toLocaleString()} / mo`;
  }

  /* =========================================================================
     03: Live SHA-256 Merkle Tree — Hashes ACTUAL Upstream Decision Context!
     ========================================================================= */
  function buildLiveEvents(tier, info, m) {
    return [
      "E0:SessionStart",
      `E1:Intent(${STATE.imp}x${STATE.rev})`,
      `E2:Archon(${STATE.frozen ? "FREEZE" : tier})`,
      `E3:Council(${STATE.frozen ? "0" : info.agents.length}ag)`,
      `E4:Router(${m.topTier}/$${Math.round(m.routedCost)})`,
      `E5:Policy(${STATE.frozen ? "BLOCKED" : "PASS"})`,
      `E6:Sandbox(vol=${STATE.volK}k)`,
      "E7:AnchorCommit",
    ];
  }

  function fallbackHash(str) {
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < str.length; i++) {
      h1 = Math.imul(h1 ^ str.charCodeAt(i), 0x01000193);
      h2 = Math.imul(h2 ^ (str.charCodeAt(i) + i), 0x85ebca6b);
    }
    return ((h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0")).repeat(4);
  }

  async function sha256Hex(str) {
    if (window.crypto && window.crypto.subtle) {
      const buf = new TextEncoder().encode(str);
      const dig = await window.crypto.subtle.digest("SHA-256", buf);
      return Array.from(new Uint8Array(dig)).map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    return fallbackHash(str);
  }

  async function computeTree(events) {
    const l0 = await Promise.all(events.map((e) => sha256Hex(e)));
    const l1 = [];
    for (let i = 0; i < 8; i += 2) l1.push(await sha256Hex(l0[i] + l0[i + 1]));
    const l2 = [await sha256Hex(l1[0] + l1[1]), await sha256Hex(l1[2] + l1[3])];
    const root = await sha256Hex(l2[0] + l2[1]);
    return [l0, l1, l2, [root]];
  }

  function isTamperedNode(level, idx) {
    if (STATE.tamperedLeaf === null) return false;
    return Math.floor(STATE.tamperedLeaf / Math.pow(2, level)) === idx;
  }

  async function renderMerkle(tier, info, m) {
    const baseEvents = buildLiveEvents(tier, info, m);
    const cleanTree = await computeTree(baseEvents);
    const activeEvents = baseEvents.map((e, i) => (i === STATE.tamperedLeaf ? `${e}[TAMPERED]` : e));
    const tree = await computeTree(activeEvents);

    const svg = $("merkleSvg");
    const NS = "http://www.w3.org/2000/svg";
    svg.innerHTML = "";
    const mk = (tag, attrs, txt) => {
      const el = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      if (txt !== undefined) el.textContent = txt;
      return el;
    };

    const yLevels = [232, 166, 102, 42];
    const coords = [0, 1, 2, 3].map((lvl) => {
      const count = 8 / Math.pow(2, lvl);
      const step = 560 / count;
      return Array.from({ length: count }, (_, i) => ({ x: 20 + step * i + step / 2, y: yLevels[lvl] }));
    });

    const pathSet = new Set();
    const sibSteps = [];
    let cur = STATE.selectedLeaf;
    for (let lvl = 0; lvl < 3; lvl++) {
      pathSet.add(`${lvl}:${cur}`);
      const sib = cur % 2 === 0 ? cur + 1 : cur - 1;
      sibSteps.push({ level: lvl, idx: sib, position: cur % 2 === 0 ? "right" : "left", hash: tree[lvl][sib] });
      cur = Math.floor(cur / 2);
    }
    pathSet.add("3:0");

    for (let lvl = 0; lvl < 3; lvl++) {
      for (let i = 0; i < coords[lvl].length; i++) {
        const p = Math.floor(i / 2);
        const a = coords[lvl][i];
        const b = coords[lvl + 1][p];
        const bad = isTamperedNode(lvl, i);
        const onPath = pathSet.has(`${lvl}:${i}`);
        svg.appendChild(mk("line", {
          x1: a.x, y1: a.y - 16, x2: b.x, y2: b.y + 16,
          stroke: bad ? "#be123c" : onPath ? "#0369a1" : "rgba(15,23,42,0.16)",
          "stroke-width": bad || onPath ? 2.4 : 1.2,
        }));
      }
    }

    for (let lvl = 0; lvl < 4; lvl++) {
      for (let i = 0; i < coords[lvl].length; i++) {
        const pt = coords[lvl][i];
        const bad = isTamperedNode(lvl, i);
        const onPath = pathSet.has(`${lvl}:${i}`);
        const isSib = sibSteps.some((s) => s.level === lvl && s.idx === i);
        const g = mk("g", { style: lvl === 0 ? "cursor:pointer" : "cursor:default" });
        const w = lvl === 3 ? 116 : lvl === 2 ? 96 : lvl === 1 ? 82 : 62;
        const label = lvl === 0 ? `E${i}` : lvl === 3 ? "ROOT" : `H${lvl}.${i}`;
        const hShort = tree[lvl][i].slice(0, lvl === 3 ? 10 : 6);
        g.appendChild(mk("rect", {
          x: pt.x - w / 2, y: pt.y - 16, width: w, height: 32, rx: 6,
          fill: bad ? "#fff1f2" : onPath ? "#eff6ff" : isSib ? "#ecfdf5" : "#ffffff",
          stroke: bad ? "#be123c" : onPath ? "#0369a1" : isSib ? "#047857" : "#cbd5e1",
          "stroke-width": bad || onPath || isSib ? 1.8 : 1.1,
        }));
        g.appendChild(mk("text", { x: pt.x, y: pt.y - 3, "text-anchor": "middle", fill: "#0f172a", "font-family": "JetBrains Mono, monospace", "font-size": 9.5, "font-weight": 700 }, label));
        g.appendChild(mk("text", { x: pt.x, y: pt.y + 10, "text-anchor": "middle", fill: bad ? "#be123c" : "#475569", "font-family": "JetBrains Mono, monospace", "font-size": 8.5 }, hShort));
        if (lvl === 0) {
          g.addEventListener("click", () => { STATE.selectedLeaf = i; renderAll(); });
        }
        svg.appendChild(g);
      }
    }

    const expectedRoot = cleanTree[3][0];
    const currentRoot = tree[3][0];
    const valid = expectedRoot === currentRoot;
    $("merkleSelTitle").textContent = `Proof for ${baseEvents[STATE.selectedLeaf]}`;
    const lines = [
      `leaf_payload:  ${activeEvents[STATE.selectedLeaf]}`,
      `leaf_hash:     ${tree[0][STATE.selectedLeaf].slice(0, 24)}…`,
      `expected_root: ${expectedRoot.slice(0, 24)}…`,
      `current_root:  ${currentRoot.slice(0, 24)}…`,
      `status:        ${valid ? "VERIFIED ✓ (root matches live state)" : "MISMATCH ✗ (tamper cascaded to root!)"}`,
      "",
      "MerkleInclusionProof.path:",
      ...sibSteps.map((s, idx) => `  [${idx}] ${s.position.padEnd(5)} sibling=${s.hash.slice(0, 20)}…`),
    ];
    const box = $("merkleProofBox");
    box.textContent = lines.join("\n");
    box.style.borderColor = valid ? "#e2e8f0" : "#fecdd3";
    box.style.borderLeftColor = valid ? "#047857" : "#be123c";

    $("lgValMerkle").textContent = valid ? `OK · ${currentRoot.slice(0, 8)}…` : "MISMATCH ✗";
    $("lgNodeMerkle").className = `lg-node ${valid ? "is-ok" : "is-fail"}`;
  }

  function renderAll() {
    const tier = calculateTier(STATE.imp, STATE.rev);
    const info = TIER_INFO[tier];
    const m = computeRouterMetrics(tier, info);
    latestMetrics = m;

    renderArchon(tier, info);
    renderRouter(tier, info, m);
    renderMerkle(tier, info, m);

    const shortImp = STATE.imp.replace("cross_module", "CROSS_MOD").replace("system_wide", "SYS_WIDE").toUpperCase();
    $("lgValArchon").textContent = STATE.frozen ? "FROZEN" : `${tier} · ${shortImp}`;
    $("lgNodeArchon").className = `lg-node ${STATE.frozen ? "is-fail" : tier === "T3" ? "is-warn" : "is-info"}`;

    $("lgValCouncil").textContent = STATE.frozen ? "0 active" : `${info.agents.length} ag (${(STATE.syncTier ? info.tokenMult : 1).toFixed(1)}× tok)`;
    $("lgNodeCouncil").className = `lg-node ${STATE.frozen ? "is-fail" : info.agents.length === 3 ? "is-info" : "is-ok"}`;

    $("lgValRouter").textContent = STATE.frozen ? "HALTED ($0)" : `$${Math.round(m.routedCost).toLocaleString()}/mo (${m.savedPct}% off)`;
    $("lgNodeRouter").className = `lg-node ${STATE.frozen ? "is-fail" : m.savedPct >= 65 ? "is-ok" : "is-warn"}`;

    ["lgNodeArchon", "lgNodeCouncil", "lgNodeRouter", "lgNodeMerkle"].forEach(pulseLinkNode);
  }

  /* =========================================================================
     Event Wiring
     ========================================================================= */
  document.querySelectorAll(".p-btn").forEach((b) => {
    b.addEventListener("click", () => {
      const p = PRESETS[b.dataset.preset];
      if (!p) return;
      STATE.frozen = false;
      STATE.imp = p.imp;
      STATE.rev = p.rev;
      STATE.comp = p.comp;
      STATE.cachePct = p.cachePct;
      STATE.tamperedLeaf = null;
      $("freezeBtn").setAttribute("aria-pressed", "false");
      $("freezeBtn").textContent = "activate_freeze()";
      document.querySelectorAll(".p-btn").forEach((x) => x.classList.toggle("is-active", x === b));
      renderAll();
    });
  });

  $("freezeBtn").addEventListener("click", () => {
    STATE.frozen = !STATE.frozen;
    $("freezeBtn").setAttribute("aria-pressed", String(STATE.frozen));
    $("freezeBtn").textContent = STATE.frozen ? "deactivate_freeze()" : "activate_freeze()";
    renderAll();
  });

  $("syncTierBtn").addEventListener("click", () => { STATE.syncTier = !STATE.syncTier; renderAll(); });
  $("slComp").addEventListener("input", (e) => { STATE.comp = Number(e.target.value); renderAll(); });
  $("slCache").addEventListener("input", (e) => { STATE.cachePct = Number(e.target.value); renderAll(); });
  $("slVol").addEventListener("input", (e) => { STATE.volK = Number(e.target.value); renderAll(); });
  $("slOutTok").addEventListener("input", (e) => { STATE.outTok = Number(e.target.value); renderAll(); });

  $("tamperLeafBtn").addEventListener("click", () => { STATE.tamperedLeaf = STATE.selectedLeaf; renderAll(); });
  $("resetMerkleBtn").addEventListener("click", () => { STATE.tamperedLeaf = null; renderAll(); });

  const dlg = $("archDialog");
  const openDlg = () => { if (dlg && typeof dlg.showModal === "function") dlg.showModal(); };
  $("openArchBtn").addEventListener("click", openDlg);
  $("heroDiagramsBtn").addEventListener("click", openDlg);
  $("bentoDiagramsBtn").addEventListener("click", openDlg);
  dlg.addEventListener("click", (e) => {
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
  });

  const QS = {
    backend: `git clone https://github.com/malikarpit/Aegion.git
cd Aegion/aegion-backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
ENVIRONMENT=testing pytest tests/ -q`,
    frontend: `cd Aegion/aegion-frontend
npm install
npm test      # 10/10 Vitest unit suite
npm run build # Next.js 16 across 23 routes`,
    vscode: `cd Aegion/aegion-vscode
npm install
npm run lint
npm run compile # Webpack bundle out/extension.js`,
  };
  let curQs = "backend";
  const renderQs = () => { $("qsCode").textContent = QS[curQs]; };
  document.querySelectorAll(".qs-tab").forEach((t) => {
    t.addEventListener("click", () => {
      curQs = t.dataset.qs;
      document.querySelectorAll(".qs-tab").forEach((x) => {
        const on = x === t;
        x.classList.toggle("is-active", on);
        x.setAttribute("aria-selected", String(on));
      });
      renderQs();
    });
  });
  $("copyQsBtn").addEventListener("click", async () => {
    const b = $("copyQsBtn");
    try { await navigator.clipboard.writeText($("qsCode").textContent); b.textContent = "Copied!"; }
    catch { b.textContent = "Select"; }
    setTimeout(() => { b.textContent = "Copy"; }, 1300);
  });

  /* Subtle scroll chrome */
  const barEl = $("readProgress");
  let scrollRaf = 0;
  const updateScrollChrome = () => {
    scrollRaf = 0;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (barEl) barEl.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4)})`;
    const probe = window.scrollY + 140;
    let activeId = "";
    document.querySelectorAll("main section[id]").forEach((sec) => { if (sec.offsetTop <= probe) activeId = sec.id; });
    document.querySelectorAll(".nav-links a[href^='#']").forEach((a) => {
      a.classList.toggle("is-current", a.getAttribute("href") === `#${activeId}`);
    });
  };
  window.addEventListener("scroll", () => { if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScrollChrome); }, { passive: true });
  window.addEventListener("resize", updateScrollChrome, { passive: true });

  document.querySelectorAll("a[href^='#']").forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href").slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", `#${id}`);
    });
  });

  document.querySelectorAll(".ledger-cell, .spotlight").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`);
      el.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
    });
  });

  if (!reducedMotion) {
    document.querySelectorAll(".count-up").forEach((el) => {
      const target = Number(el.dataset.target);
      const comma = el.dataset.fmt === "comma";
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0) / 680);
        const val = Math.round(target * (1 - Math.pow(1 - p, 3)));
        el.textContent = comma ? val.toLocaleString() : String(val);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  if (!reducedMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-visible");
        en.target.classList.remove("reveal-wait");
        io.unobserve(en.target);
      });
    }, { threshold: 0.08 });
    document.querySelectorAll(".reveal-card").forEach((card) => {
      if (card.getBoundingClientRect().top > window.innerHeight * 0.95) card.classList.add("reveal-wait");
      io.observe(card);
    });
  }

  renderAll();
  renderQs();
  updateScrollChrome();
})();
