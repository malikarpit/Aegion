(() => {
  "use strict";

  const themeBtn = document.getElementById("themeToggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const root = document.documentElement;
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    });
  }

  // Interactive Archon T0-T3 Governance Gate & FrugalGPT Cascade Simulator
  const slComp = document.getElementById("slComp");
  const slBlast = document.getElementById("slBlast");
  const slSens = document.getElementById("slSens");
  const slCache = document.getElementById("slCache");
  const slVol = document.getElementById("slVol");

  function renderGate() {
    const comp = Number(slComp.value);
    const blast = Number(slBlast.value);
    const sens = Number(slSens.value) === 1;
    const cacheHit = Number(slCache.value) === 1;
    const volK = Number(slVol.value);

    document.getElementById("lblComp").textContent = `${comp} / 100`;
    document.getElementById("lblBlast").textContent = `${blast} file${blast > 1 ? "s" : ""}`;
    document.getElementById("lblSens").textContent = sens ? "Yes (High-Risk)" : "No";
    document.getElementById("lblCache").textContent = cacheHit ? "Yes (Redis Hit)" : "No";
    document.getElementById("lblVol").textContent = `${volK}k calls`;

    // Risk scoring heuristic mirroring Archon T0-T3 tiers
    const riskScore = Math.min(100, comp * 0.45 + blast * 2.5 + (sens ? 40 : 0));

    let tier, model, quorum, savingsPct, action;
    if (cacheHit && !sens && blast <= 3) {
      tier = "T0 · Instant Cache";
      model = "Zero-LLM (Redis)";
      quorum = "0 Agents (Cached)";
      savingsPct = 98;
      action = "Semantic cache hit satisfies invariant check cleanly in sub-10ms with 0 frontier tokens spent.";
    } else if (riskScore >= 72 || sens) {
      tier = "T3 · Critical Lock";
      model = "Frontier Reasoning";
      quorum = "3 Agents (Arch + Sec + QA)";
      savingsPct = Math.round(18 + (cacheHit ? 12 : 0));
      action = "Requires full 3-agent LangGraph deliberation, Sandbox isolation, and explicit Thought-Commit ADR persistence before commit.";
    } else if (riskScore >= 48 || blast >= 6) {
      tier = "T2 · Council Review";
      model = "Balanced Cascade";
      quorum = "3 Agents (Arch + Sec + QA)";
      savingsPct = 52;
      action = "Cascade dispatches draft synthesis to mid-tier model and escalates security invariant verification only when confidence drops.";
    } else if (comp >= 30 || blast >= 3) {
      tier = "T1 · Standard Gate";
      model = "Frugal Fast Tier";
      quorum = "2 Agents (Arch + QA)";
      savingsPct = 78;
      action = "Handled by fast low-cost tier with automated AST + constitutional invariant validation and zero frontier spend.";
    } else {
      tier = "T0 · Auto-Allow";
      model = "Lightweight Local / Flash";
      quorum = "1 Sentinel Check";
      savingsPct = 91;
      action = "Low-blast-radius change passes single sentinel invariant check without invoking full council debate.";
    }

    const baselineUsd = volK * 15.0; // illustrative frontier baseline $15 per 1k calls
    const projectedUsd = baselineUsd * (1 - savingsPct / 100);

    document.getElementById("outTier").textContent = tier;
    document.getElementById("outModel").textContent = model;
    document.getElementById("outQuorum").textContent = quorum;
    document.getElementById("outSavings").textContent = `${savingsPct}% saved`;
    document.getElementById("gateVerdict").innerHTML =
      `<strong>Gate Verdict:</strong> ${action}<br/><span class="muted-note">Illustrative monthly model spend at ${volK}k calls: <code>$${projectedUsd.toFixed(0)}</code> vs. <code>$${baselineUsd.toFixed(0)}</code> uncascaded frontier baseline.</span>`;
  }

  [slComp, slBlast, slSens, slCache, slVol].forEach((el) => el.addEventListener("input", renderGate));
  renderGate();

  const QS = {
    backend: `git clone https://github.com/malikarpit/Aegion.git
cd Aegion/aegion-backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
ENVIRONMENT=testing pytest tests/ -q`,
    frontend: `cd Aegion/aegion-frontend
npm install
npm test
npm run build && npm run dev`,
    vscode: `cd Aegion/aegion-vscode
npm install
npm run lint
npm run compile`,
    docker: `git clone https://github.com/malikarpit/Aegion.git
cd Aegion
docker compose up --build -d
curl http://localhost:8080/api/v1/health/live`,
  };

  const qsCode = document.getElementById("qsCode");
  const copyBtn = document.getElementById("copyQsBtn");
  let activeQs = "backend";

  function renderQs() { qsCode.textContent = QS[activeQs]; }
  document.querySelectorAll("[data-qs]").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("[data-qs]").forEach((t) => t.classList.remove("is-active"));
      tab.classList.add("is-active");
      activeQs = tab.dataset.qs;
      renderQs();
    });
  });
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(QS[activeQs]);
        copyBtn.textContent = "Copied!";
        setTimeout(() => { copyBtn.textContent = "Copy"; }, 1400);
      } catch {
        copyBtn.textContent = "Select & Copy";
      }
    });
  }
  renderQs();
})();
