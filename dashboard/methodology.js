(() => {
  "use strict";

  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtScore(v) {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return "—";
    return Number(v).toFixed(1);
  }

  function fmtNum(v) {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return "—";
    const n = Number(v);
    if (Math.abs(n) >= 1e4) return Math.round(n).toLocaleString("en-US");
    if (Number.isInteger(n)) return n.toLocaleString("en-US");
    return n.toFixed(2);
  }

  function mcLevelLabel(level) {
    const k = String(level || "").toLowerCase();
    if (k === "high") return "High";
    if (k === "medium") return "Medium";
    if (k === "low") return "Low";
    return level ? String(level) : "—";
  }

  function mcPillClass(level) {
    const k = String(level || "").toLowerCase();
    if (k === "high") return "pill-ok";
    if (k === "low") return "pill-warn";
    return "";
  }

  function mcPill(mc) {
    if (!mc || !mc.level) return `<span class="pill">—</span>`;
    const scorePart = mc.score !== null && mc.score !== undefined ? ` (${mc.score})` : "";
    return `<span class="pill ${mcPillClass(mc.level)}">${esc(mcLevelLabel(mc.level))}${esc(scorePart)}</span>`;
  }

  function primarySeries(ind) {
    const series = ind.sub_series || [];
    return series.find((s) => s.series_id === ind.primary_series_id)
      || series.find((s) => s.is_primary)
      || series[0]
      || null;
  }

  function uniqueJoin(values) {
    const out = [];
    for (const v of values) {
      if (v && !out.includes(v)) out.push(v);
    }
    return out;
  }

  function sourceLabel(ind) {
    const names = uniqueJoin((ind.sub_series || []).map((s) => s.source_name));
    if (names.length) return names.join(" · ");
    if (ind.source_class === "event_rubric") return "Event rubric sources";
    return "—";
  }

  function cadenceLabel(ind) {
    const cadences = uniqueJoin((ind.sub_series || []).map((s) => s.cadence));
    if (cadences.length) return cadences.join(" · ");
    if (ind.source_class === "event_rubric") return "event";
    return "—";
  }

  function stalenessLabel(ind) {
    if (ind.data_status === "awaiting_llm_rubric") {
      const age = ind.data_age_days;
      return age === null || age === undefined ? "Awaiting rubric" : `Awaiting rubric · ${age}d`;
    }
    if (ind.is_stale) {
      const age = ind.data_age_days;
      const reason = ind.staleness_reason ? ` · ${String(ind.staleness_reason).replace(/_/g, " ")}` : "";
      return age === null || age === undefined ? `Stale${reason}` : `Stale · ${age}d${reason}`;
    }
    const age = ind.data_age_days;
    return age === null || age === undefined ? "Fresh" : `Fresh · ${age}d`;
  }

  function findInd(indicators, id) {
    return (indicators || []).find((i) => i.indicator_id === id) || null;
  }

  function blendRows(ind) {
    const comps = ind?.scores?.severity?.inputs?.blend_components || [];
    if (!comps.length) return `<div class="subtle-note">Live blend components are not present on this snapshot.</div>`;
    return `<div class="table-wrap"><table class="blend-table">
      <thead><tr><th>Series</th><th>Weight</th><th>Level stress</th><th>Direction</th></tr></thead>
      <tbody>
        ${comps.map((c) => `<tr>
          <td><code>${esc(c.series_id)}</code></td>
          <td class="num">${esc(fmtNum(c.weight))}</td>
          <td class="num">${esc(fmtNum(c.level_stress))}</td>
          <td>${esc(c.direction || "—")}</td>
        </tr>`).join("")}
      </tbody>
    </table></div>`;
  }

  function sourceRows(indicators) {
    return indicators.map((ind) => {
      const num = ind.is_priority_15 ? `#${ind.watchlist_number}` : "Sup";
      const date = ind.observation_date || primarySeries(ind)?.observation_date || "—";
      return `<tr>
        <td class="num">${esc(num)}</td>
        <td>
          <div class="ind-name">${esc(ind.name)}</div>
          <div class="ind-sub">${esc(ind.indicator_id)} · ${esc((ind.source_class || "").replace(/_/g, " "))}</div>
        </td>
        <td>${esc(sourceLabel(ind))}</td>
        <td>${esc(cadenceLabel(ind))}</td>
        <td>
          <div>${esc(date)}</div>
          <div class="ind-sub">${esc(stalenessLabel(ind))}</div>
        </td>
        <td>${mcPill(ind.measurement_confidence)}</td>
      </tr>`;
    }).join("");
  }

  function sourcesTable(title, indicators) {
    return `<section class="panel">
      <div class="panel-header">
        <div>
          <h3>${esc(title)}</h3>
          <p class="panel-sub">Read live from <code>dashboard/data/latest.json</code> · ${indicators.length} indicators</p>
        </div>
      </div>
      <div class="table-wrap">
        <table class="sources-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Indicator</th>
              <th>Live data source</th>
              <th>Update cadence</th>
              <th>Latest observation / staleness</th>
              <th>Measure Confidence</th>
            </tr>
          </thead>
          <tbody>${sourceRows(indicators)}</tbody>
        </table>
      </div>
    </section>`;
  }

  function renderMethodology(raw) {
    const root = document.getElementById("methodology-root");
    if (!root) return;
    const snapshot = raw?.snapshot || raw || {};
    const forecast = raw?.forecast || {};
    const indicators = [...(snapshot.indicators || [])].sort((a, b) => {
      const ap = a.is_priority_15 ? 0 : 1;
      const bp = b.is_priority_15 ? 0 : 1;
      if (ap !== bp) return ap - bp;
      return (a.watchlist_number || 999) - (b.watchlist_number || 999);
    });
    const priority = indicators.filter((i) => i.is_priority_15);
    const supporting = indicators.filter((i) => !i.is_priority_15);
    const scores = snapshot.summary_scores || {};
    const ind06 = findInd(indicators, "IND-06");
    const ind09 = findInd(indicators, "IND-09");
    const ind11 = findInd(indicators, "IND-11");
    const ind12 = findInd(indicators, "IND-12");
    const awaiting = indicators.filter((i) => i.data_status === "awaiting_llm_rubric");
    const mode = forecast.generation_mode || "deterministic_fallback";
    const provider = forecast.provider_meta?.provider || "none";
    const decay06 = ind06?.scores?.urgency?.inputs?.stale_urgency_decay;
    const urg06 = ind06?.scores?.urgency?.value;
    const sev12 = ind12?.scores?.severity?.value;
    const lev12 = primarySeries(ind12 || {})?.current_value;
    const mcCounts = { high: 0, medium: 0, low: 0 };
    for (const ind of indicators) {
      const lvl = String(ind.measurement_confidence?.level || "").toLowerCase();
      if (mcCounts[lvl] !== undefined) mcCounts[lvl] += 1;
    }

    root.innerHTML = `
      <div class="method-stack">
        <section class="panel">
          <div class="panel-header">
            <div>
              <h3>Methodology &amp; Sources</h3>
              <p class="panel-sub">Deterministic scoring, Measure Confidence, and live coverage from the current snapshot</p>
            </div>
          </div>
          <p class="method-lead">This view documents how the three 0–100 scores, Measure Confidence, and source coverage are computed. Headline numbers and the Sources table are read from the live bundle so they stay aligned with the Brief. Specs: <code>blueprint-v1.md</code>, <code>scoring-spec-v1.md</code>, <code>llm-contract-v1.md</code>, and <code>scoring/engine.py</code>.</p>
          <div class="live-chip-row">
            <span class="pill pill-accent">Severity ${esc(fmtScore(scores.severity?.value))} / 100</span>
            <span class="pill pill-accent">Systemic Risk ${esc(fmtScore(scores.systemic_risk?.value))} / 100</span>
            <span class="pill pill-accent">Urgency ${esc(fmtScore(scores.urgency?.value))} / 100</span>
            <span class="pill">${esc(priority.length)} priority · ${esc(supporting.length)} supporting</span>
          </div>
        </section>

        <section class="panel">
          <div class="panel-header">
            <div>
              <h3>Three separate 0–100 scores</h3>
              <p class="panel-sub">Never combined into a single index · Vulnerability and momentum, not collapse probability</p>
            </div>
          </div>
          <div class="method-grid">
            <div class="method-card">
              <h4>Severity</h4>
              <p>Damage of the current state. Tier weight scales actual stress; there is no flat floor.</p>
              <code class="formula">Severity = 100 × level_stress × (0.60 + 0.40 × w_sev)</code>
              <p>Live headline: <strong>${esc(fmtScore(scores.severity?.value))}</strong> / 100</p>
            </div>
            <div class="method-card">
              <h4>Systemic Risk</h4>
              <p>Structural vulnerability to cross-system spillover. Gated by active stress and amplified by co-movement.</p>
              <code class="formula">own_stress = max(level_stress, 0.75 × speed)</code>
              <code class="formula">Systemic Risk = 100 × own_stress × w_sys × (0.45 + 0.55 × co_movement)</code>
              <p>Live headline: <strong>${esc(fmtScore(scores.systemic_risk?.value))}</strong> / 100</p>
            </div>
            <div class="method-card">
              <h4>Urgency</h4>
              <p>Speed and acceleration of deterioration, gated so a healthy or improving series cannot score high.</p>
              <code class="formula">active_pressure = clip(0.55×speed + 0.30×accel_mag + 0.15×max(0, level_stress−0.50)×2)</code>
              <code class="formula">Urgency = 100 × active_pressure × (0.55 + 0.45 × w_urg) + event_urgency_boost</code>
              <p>Live headline: <strong>${esc(fmtScore(scores.urgency?.value))}</strong> / 100</p>
            </div>
          </div>
          <div class="method-card" style="margin-top:10px;">
            <h4>National rollup</h4>
            <p class="method-copy">Priority indicators are grouped into analytical domains. Each domain score is a top-weighted blend: <code>0.60 × max + 0.40 × mean</code>, excluding reporting-change-only spikes. The three national headlines are the attention-weighted average of those domain scores. Event-rubric indicators awaiting an LLM score are excluded from the rollup.</p>
          </div>
        </section>

        <section class="panel">
          <div class="panel-header">
            <div>
              <h3>Multi-series blending, regulatory anchors, and stale-data decay</h3>
              <p class="panel-sub">Live inputs from the current scored snapshot</p>
            </div>
          </div>

          <div class="method-card">
            <h4>IND-09 · Unemployment and real wage growth</h4>
            <p>Four labor series are blended so employment slack and real-wage erosion both count. Weights: unemployment 0.40, U-6 underemployment 0.20, real hourly earnings 0.20, median weekly real earnings 0.20. Combined stress uses a 0.25 stress floor: <code>level_stress = 0.75 × weighted mean + 0.25 × max component stress</code>.</p>
            <div class="live-chip-row">
              <span class="pill">Live severity ${esc(fmtScore(ind09?.scores?.severity?.value))}</span>
              <span class="pill">${esc(ind09?.scores?.severity?.inputs?.normalization_mode || "blend")}</span>
            </div>
            ${blendRows(ind09)}
          </div>

          <div class="method-card" style="margin-top:10px;">
            <h4>IND-11 · Bank deposits and liquidity</h4>
            <p>Nominal deposit growth is not allowed to mask banking stress. Weights: total deposits 0.25, uninsured deposit share 0.35, trailing-4Q failures 0.30, core deposit share 0.10. Combined stress uses a 0.35 stress floor so the weakest banking axis still lifts the indicator.</p>
            <div class="live-chip-row">
              <span class="pill">Live severity ${esc(fmtScore(ind11?.scores?.severity?.value))}</span>
              <span class="pill">${esc(ind11?.direction || "—")}</span>
              <span class="pill">${esc(ind11?.scores?.severity?.inputs?.normalization_mode || "blend")}</span>
            </div>
            ${blendRows(ind11)}
          </div>

          <div class="method-card" style="margin-top:10px;">
            <h4>IND-12 · Bank capital adequacy · regulatory anchors</h4>
            <p>Tier-1 leverage and equity-to-assets use <code>fixed_anchor</code> maps grounded in FDIC Prompt Corrective Action floors, then blend 0.65 / 0.35. A healthy post-2010 reading stays low: 5.0% Tier-1 leverage is the well-capitalized floor (stress 0.85) and 4.0% is the adequate floor (stress 1.00). Readings near 8.5–9.5% map to stress 0.22–0.05.</p>
            <div class="live-chip-row">
              <span class="pill">Live Tier-1 leverage ${esc(fmtNum(lev12))}%</span>
              <span class="pill">Live severity ${esc(fmtScore(sev12))}</span>
              <span class="pill">${esc(ind12?.scores?.severity?.inputs?.normalization_mode || "blended_weighted_mean")}</span>
            </div>
            ${blendRows(ind12)}
          </div>

          <div class="method-card" style="margin-top:10px;">
            <h4>IND-06 · Trust in government and courts · stale-data urgency decay</h4>
            <p>When the primary series is stale, Urgency speed and acceleration are multiplied by <code>stale_urgency_decay = 0.25</code> before the Urgency formula runs. Severity is unchanged. Slow surveys IND-01 and IND-06 may also receive an event-overlay Urgency boost capped at +25; that overlay never rewrites the survey value.</p>
            <div class="live-chip-row">
              <span class="pill ${ind06?.is_stale ? "pill-warn" : "pill-ok"}">${ind06?.is_stale ? "Primary series stale" : "Primary series fresh"}</span>
              <span class="pill">Live decay ${esc(decay06 === undefined || decay06 === null ? "—" : decay06)}</span>
              <span class="pill">Live urgency ${esc(fmtScore(urg06))}</span>
              <span class="pill">Age ${esc(ind06?.data_age_days ?? "—")}d</span>
            </div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-header">
            <div>
              <h3>Measure Confidence</h3>
              <p class="panel-sub">High / Medium / Low from observation depth, freshness, multi-series coverage, and rubric status</p>
            </div>
          </div>
          <p class="method-copy">Each indicator carries a deterministic Measure Confidence level, a 0–100 score, a short reason, and the underlying factors. The Brief watchlist and inspector read the same field.</p>
          <ul class="method-list">
            <li><strong>Rubric status:</strong> <code>awaiting_llm_rubric</code> is always Low (score 20). Any other non-ok data status is Low (score 10).</li>
            <li><strong>Source reliability base:</strong> High 92, Medium-High 82, Medium 68, Low-Medium 52, Low 32.</li>
            <li><strong>Observation depth:</strong> 1 or fewer primary observations subtracts 35; fewer than 5 subtracts 18. Two or more sub-series are recorded as coverage, not as a separate bonus.</li>
            <li><strong>Freshness:</strong> stale data subtracts 18, or 25 when age is 730 days or more.</li>
            <li><strong>Reporting:</strong> <code>reporting_change</code> subtracts 35; mixed or unclear reporting subtracts 15.</li>
            <li><strong>Hard caps:</strong> Low reliability, reporting change, or ≤1 observation forces Low (score ≤ 44). Stale data, Medium/Low-Medium reliability, mixed reporting, or fewer than 5 observations forces Medium (score ≤ 74). Otherwise the level is High.</li>
          </ul>
          <div class="live-chip-row">
            <span class="pill pill-ok">High ${mcCounts.high}</span>
            <span class="pill">Medium ${mcCounts.medium}</span>
            <span class="pill pill-warn">Low ${mcCounts.low}</span>
          </div>
        </section>

        ${sourcesTable("Sources & Coverage · Priority 15", priority)}
        ${sourcesTable("Sources & Coverage · Supporting indicators", supporting)}

        <section class="panel">
          <div class="panel-header">
            <div>
              <h3>Scenario transparency</h3>
              <p class="panel-sub">Layer 3 currently runs without a live LLM provider</p>
            </div>
          </div>
          <div class="note-box">
            Scenarios currently run in deterministic fallback mode (<code>LLM_PROVIDER=none</code>, generation mode <code>${esc(mode)}</code>, provider <code>${esc(provider)}</code>). The four <code>event_rubric</code> indicators — IND-02, IND-04, IND-07, and IND-08 — await a live LLM provider and remain unscored rather than being filled with 0 or 50. Live awaiting count: ${esc(awaiting.length)}.
          </div>
        </section>
      </div>`;
  }

  function setView(view) {
    const monitor = document.getElementById("view-monitor");
    const method = document.getElementById("view-methodology");
    const social = document.getElementById("view-social");
    const tabs = document.querySelectorAll("#view-nav .view-tab");
    const next = ["methodology", "social"].includes(view) ? view : "monitor";
    if (monitor) monitor.classList.toggle("hidden", next !== "monitor");
    if (method) method.classList.toggle("hidden", next !== "methodology");
    if (social) social.classList.toggle("hidden", next !== "social");
    tabs.forEach((tab) => {
      const active = tab.dataset.view === next;
      tab.classList.toggle("active", active);
      if (active) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    });
    const hash = next === "methodology" ? "#methodology" : next === "social" ? "#social" : "#monitor";
    if (location.hash !== hash) history.replaceState(null, "", hash);
    window.scrollTo(0, 0);
  }

  function wireViewNav() {
    const nav = document.getElementById("view-nav");
    const initial = location.hash === "#methodology" ? "methodology" : location.hash === "#social" ? "social" : "monitor";
    if (!nav || nav.dataset.wired === "1") {
      setView(initial);
      return;
    }
    nav.dataset.wired = "1";
    nav.querySelectorAll(".view-tab").forEach((btn) => {
      btn.addEventListener("click", () => setView(btn.dataset.view));
    });
    window.addEventListener("hashchange", () => {
      setView(location.hash === "#methodology" ? "methodology" : location.hash === "#social" ? "social" : "monitor");
    });
    setView(initial);
  }

  window.renderMethodology = renderMethodology;
  window.wireViewNav = wireViewNav;
})();
