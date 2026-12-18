/* Aegion v6 — Interactive Architectural Control Plane Engine */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =========================================================================
     01: Exact Archon T0-T3 Governance Matrix (decision_intent.py:144-162)
     ========================================================================= */
  const IMPACTS = ["trivial", "local", "cross_module", "system_wide", "external"];
  const REVS = ["trivial", "easy", "moderate", "difficult", "irreversible"];

  function calculateTier(impact, rev) {
    if (impact === "trivial" && (rev === "trivial" || rev === "easy")) return "T0";
    if ((impact === "trivial" || impact === "local") && ["trivial", "easy", "moderate"].includes(rev)) return "T1";
    if ((impact === "local" || impact === "cross_module") && rev !== "irreversible") return "T2";
    return "T3";
  }

  const TIER_INFO = {
    T0: { title: "T0 · Auto-Approved", color: "#047857", agents: ["qa"], note: "Trivial & easily reversible: automated policy pass with single QA verification.", quorum: "1 agent (QA)" },
    T1: { title: "T1 · User-Approved", color: "#0369a1", agents: ["arch", "qa"], note: "Local scope: user confirmation required with Architect + QA advisory checks.", quorum: "2 agents (Arch + QA)" },
    T2: { title: "T2 · Architect-Approved", color: "#4338ca", agents: ["arch", "sec", "qa"], note: "Cross-module impact: full LangGraph council deliberation + invariant checks.", quorum: "3 agents (Full Council)" },
    T3: { title: "T3 · Team-Approved", color: "#be123c", agents: ["arch", "sec", "qa"], note: "System-wide, external, or irreversible: team quorum + Merkle-anchored evidence required.", quorum: "3 agents + Human Quorum" },
  };

  const PRESETS = {
    typo: { imp: "trivial", rev: "trivial" },
    local: { imp: "local", rev: "easy" },
    auth: { imp: "cross_module", rev: "moderate" },
    db: { imp: "system_wide", rev: "irreversible" },
  };

  let selImp = "cross_module";
  let selRev = "moderate";
  let frozen = false;

  function renderArchon() {
    const mx = $("archonMatrix");
    mx.innerHTML = "";
    IMPACTS.forEach((imp) => {
      REVS.forEach((rev) => {
        const tier = calculateTier(imp, rev);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `mx-cell mx-${tier.toLowerCase()}`;
        if (imp === selImp && rev === selRev) btn.classList.add("is-sel");
        btn.textContent = tier;
        btn.setAttribute("role", "gridcell");
        btn.setAttribute("aria-label", `${imp} x ${rev} = ${tier}`);
        btn.addEventListener("click", () => {
          selImp = imp;
          selRev = rev;
          document.querySelectorAll(".p-btn").forEach((x) => x.classList.remove("is-active"));
          renderArchon();
        });
        mx.appendChild(btn);
      });
    });

    const tier = calculateTier(selImp, selRev);
    const info = TIER_INFO[tier];
    const col = frozen ? "#be123c" : info.color;

    $("tierTitle").textContent = frozen ? "FROZEN · All Mutations Blocked" : info.title;
    $("tierMeta").textContent = `${selImp.toUpperCase()} × ${selRev.toUpperCase()} · ${frozen ? "gates.py:76 activate_freeze()" : info.quorum}`;
    $("hubTierTxt").textContent = frozen ? "LOCK" : tier;
    $("hubSubTxt").textContent = frozen ? "FREEZE MODE" : "ARCHON GATE";
    $("hubPoly").setAttribute("stroke", col);
    $("hubPulseRing").setAttribute("stroke", col);
    $("hubPulseRing").style.display = frozen ? "none" : "inline";

    ["arch", "sec", "qa"].forEach((k) => {
      const active = !frozen && info.agents.includes(k);
      const arc = $(`arc-${k}`);
      arc.setAttribute("stroke-opacity", active ? "1" : "0.14");
      arc.classList.toggle("is-active", active);
      $(`node-${k}`).setAttribute("opacity", active ? "1" : "0.3");
    });

    $("councilPolicyNote").textContent = frozen
      ? "FREEZE ACTIVE: ArchonGates._freeze_mode = True — all decision persistence blocked and ChatOps audit alert emitted (gates.py:76-90)."
      : info.note;
  }

  document.querySelectorAll(".p-btn").forEach((b) => {
    b.addEventListener("click", () => {
      const p = PRESETS[b.dataset.preset];
      if (!p) return;
      frozen = false;
      $("freezeBtn").setAttribute("aria-pressed", "false");
      $("freezeBtn").textContent = "activate_freeze()";
      selImp = p.imp;
      selRev = p.rev;
      document.querySelectorAll(".p-btn").forEach((x) => x.classList.toggle("is-active", x === b));
      renderArchon();
    });
  });

  $("freezeBtn").addEventListener("click", () => {
    frozen = !frozen;
    $("freezeBtn").setAttribute("aria-pressed", String(frozen));
    $("freezeBtn").textContent = frozen ? "deactivate_freeze()" : "activate_freeze()";
    renderArchon();
  });

  /* =========================================================================
     02: FrugalGPT 4-Tier Cascade (exact model_router.py pricing per 1M tokens)
     ========================================================================= */
  const COST_1K_CALLS = {
    cache: 0.0,
    t1: 0.22,
    t2: 1.01,
    t3: 6.00,
    t4: 4.65,
  };

  function updateRouter() {
    const comp = Number($("slComp").value);
    const cachePct = Number($("slCache").value);
    const volK = Number($("slVol").value);

    $("lblComp").textContent = `${comp} / 100`;
    $("lblCache").textContent = `${cachePct}%`;
    $("lblVol").textContent = `${volK}k`;
    $("rInVol").textContent = `${(volK * 1000).toLocaleString()} req / mo`;

    const rem = 100 - cachePct;
    const t4Share = comp > 70 ? Math.min(25, Math.round((comp - 65) * 0.55)) : comp > 40 ? 3 : 0;
    const t3Share = comp > 55 ? Math.round((comp - 40) * 0.65) : Math.max(2, Math.round(comp * 0.12));
    const t2Share = Math.max(8, Math.round(comp * 0.45));
    const rawSum = t2Share + t3Share + t4Share;
    const scale = rawSum > 85 ? 85 / rawSum : 1;

    const pT4 = Math.round((rem * t4Share * scale) / 100);
    const pT3 = Math.round((rem * t3Share * scale) / 100);
    const pT2 = Math.round((rem * t2Share * scale) / 100);
    const pT1 = Math.max(0, rem - pT2 - pT3 - pT4);

    const setFlow = (key, pct) => {
      $(`pct-${key}`).textContent = `${pct}%`;
      $(`flow-${key}`).setAttribute("stroke-width", String(Math.max(1.5, (pct / 100) * 18).toFixed(1)));
      const pulse = $(`pulse-${key}`);
      if (pulse) {
        pulse.style.opacity = pct > 0 ? "0.95" : "0";
        const speed = Math.max(0.75, 2.8 - (pct / 100) * 1.9);
        pulse.style.setProperty("--dur", `${speed.toFixed(2)}s`);
      }
    };
    setFlow("cache", cachePct);
    setFlow("t1", pT1);
    setFlow("t2", pT2);
    setFlow("t3", pT3);
    setFlow("t4", pT4);

    const frontierCost = volK * COST_1K_CALLS.t3;
    const routedCost =
      volK *
      ((cachePct * COST_1K_CALLS.cache +
        pT1 * COST_1K_CALLS.t1 +
        pT2 * COST_1K_CALLS.t2 +
        pT3 * COST_1K_CALLS.t3 +
        pT4 * COST_1K_CALLS.t4) /
        100);
    const savedPct = frontierCost > 0 ? Math.max(0, Math.round((1 - routedCost / frontierCost) * 100)) : 0;

    $("rSavingsPct").textContent = `${savedPct}% saved`;
    $("rCascadeCost").textContent = `Routed: $${Math.round(routedCost).toLocaleString()} / mo`;
    $("rFrontierCost").textContent = `All-frontier: $${Math.round(frontierCost).toLocaleString()} / mo`;
  }

  ["slComp", "slCache", "slVol"].forEach((id) => $(id).addEventListener("input", updateRouter));

  /* =========================================================================
     03: Live SHA-256 MerkleAuditTree Visualizer — Deep Vault Theme
     ========================================================================= */
  const BASE_EVENTS = [
    "E0:SessionStart",
    "E1:IntentDraft",
    "E2:ArchonT2Gate",
    "E3:CouncilVote",
    "E4:RouterSelect",
    "E5:PolicyCheck",
    "E6:SandboxRun",
    "E7:AnchorCommit",
  ];
  let selectedLeaf = 2;
  let tamperedLeaf = null;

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
    if (tamperedLeaf === null) return false;
    return Math.floor(tamperedLeaf / Math.pow(2, level)) === idx;
  }

  async function renderMerkle() {
    const cleanTree = await computeTree(BASE_EVENTS);
    const activeEvents = BASE_EVENTS.map((e, i) => (i === tamperedLeaf ? `${e}[TAMPERED]` : e));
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
    let cur = selectedLeaf;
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
          g.addEventListener("click", () => { selectedLeaf = i; renderMerkle(); });
        }
        svg.appendChild(g);
      }
    }

    const expectedRoot = cleanTree[3][0];
    const currentRoot = tree[3][0];
    const valid = expectedRoot === currentRoot;
    $("merkleSelTitle").textContent = `Proof for ${BASE_EVENTS[selectedLeaf]}`;
    const lines = [
      `leaf_hash:     ${tree[0][selectedLeaf].slice(0, 24)}…`,
      `expected_root: ${expectedRoot.slice(0, 24)}…`,
      `current_root:  ${currentRoot.slice(0, 24)}…`,
      `status:        ${valid ? "VERIFIED ✓ (root matches anchor)" : "MISMATCH ✗ (tamper cascaded to root!)"}`,
      "",
      "MerkleInclusionProof.path:",
      ...sibSteps.map((s, idx) => `  [${idx}] ${s.position.padEnd(5)} sibling=${s.hash.slice(0, 20)}…`),
    ];
    const box = $("merkleProofBox");
    box.textContent = lines.join("\n");
    box.style.borderColor = valid ? "#e2e8f0" : "#fecdd3";
    box.style.borderLeftColor = valid ? "#047857" : "#be123c";
  }

  $("tamperLeafBtn").addEventListener("click", () => { tamperedLeaf = selectedLeaf; renderMerkle(); });
  $("resetMerkleBtn").addEventListener("click", () => { tamperedLeaf = null; renderMerkle(); });

  /* =========================================================================
     04: Dialog & Quick Start Tabs
     ========================================================================= */
  const dlg = $("archDialog");
  const openDlg = () => { if (dlg && typeof dlg.showModal === "function") dlg.showModal(); };
  $("openArchBtn").addEventListener("click", openDlg);
  $("heroDiagramsBtn").addEventListener("click", openDlg);
  $("bentoDiagramsBtn").addEventListener("click", openDlg);
  dlg.addEventListener("click", (e) => {
    const r = dlg.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) dlg.close();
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

  /* =========================================================================
     05: Modern Motion & Chrome (Zero Scroll-Height Mutation!)
     ========================================================================= */
  const barEl = $("readProgress");
  let scrollRaf = 0;
  const updateScrollChrome = () => {
    scrollRaf = 0;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (barEl) barEl.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4)})`;
    const probe = window.scrollY + 140;
    let activeId = "";
    document.querySelectorAll("main section[id]").forEach((sec) => {
      if (sec.offsetTop <= probe) activeId = sec.id;
    });
    document.querySelectorAll(".nav-links a[href^='#']").forEach((a) => {
      a.classList.toggle("is-current", a.getAttribute("href") === `#${activeId}`);
    });
  };
  window.addEventListener("scroll", () => {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScrollChrome);
  }, { passive: true });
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

  // Pointer spotlight tracking on ledger & atlas cards
  document.querySelectorAll(".ledger-cell, .spotlight").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`);
      el.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
    });
  });

  // Subtle one-shot count-up on hero ledger numbers
  if (!reducedMotion) {
    document.querySelectorAll(".count-up").forEach((el) => {
      const target = Number(el.dataset.target);
      const comma = el.dataset.fmt === "comma";
      const t0 = performance.now();
      const dur = 680;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(target * eased);
        el.textContent = comma ? val.toLocaleString() : String(val);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  // One-shot IntersectionObserver reveals (never hides on scroll up!)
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

  /* Initial Render */
  renderArchon();
  updateRouter();
  renderMerkle();
  renderQs();
  updateScrollChrome();
})();
