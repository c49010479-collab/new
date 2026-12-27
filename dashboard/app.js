(() => {
  "use strict";

  const state = {
    raw: null,
    snapshot: null,
    forecast: null,
    indicators: [],
    patterns: [],
    excerpts: [],
    timeline: null,
    timelineCheckpoints: [],
    timelineAnnotations: [],
    timelineRange: "2016",
    timelineIndex: null,
    layout: "monitor",
    inspectorOpen: false,
    drawerReturnFocus: null,
    activeScoreDrawer: null,
    patternFilter: "active",
    scenarioHorizon: "all",
    watchlistScope: "priority15",
    search: "",
    tier: "all",
    direction: "all",
    quality: "all",
    sortKey: "watchlist",
    sortDir: "asc",
    compareIds: [],
    selected: { type: "indicator", id: null }
  };

  let timelineRenderFrame = null;

  const SERIES_COLORS = ["#1d4ed8", "#0f766e", "#b45309"];
  const SCORE_COLORS = { severity: "#1d4ed8", systemic_risk: "#0f766e", urgency: "#b45309" };

  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtNum(v, unit = "") {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return "—";
    const n = Number(v);
    const abs = Math.abs(n);
    let formatted;
    if (abs >= 1e9) formatted = (n / 1e9).toFixed(2) + "B";
    else if (abs >= 1e6) formatted = (n / 1e6).toFixed(2) + "M";
    else if (abs >= 1e4) formatted = Math.round(n).toLocaleString("en-US");
    else if (Number.isInteger(n)) formatted = n.toLocaleString("en-US");
    else formatted = n.toFixed(2);
    if (unit && (unit === "%" || unit.toLowerCase() === "percent")) return `${formatted}%`;
    return formatted;
  }

  function fmtPct(v) {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return "—";
    const n = Number(v);
    const sign = n > 0 ? "+" : "";
    return `${sign}${n.toFixed(1)}%`;
  }

  function fmtScore(v) {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return "—";
    return Number(v).toFixed(1);
  }

  function fmtDelta(curr, prev) {
    if (curr === null || curr === undefined || prev === null || prev === undefined) return "—";
    const d = Number(curr) - Number(prev);
    if (Number.isNaN(d)) return "—";
    if (Math.abs(d) < 0.05) return "0.0";
    return `${d > 0 ? "+" : ""}${d.toFixed(1)}`;
  }

  function deltaClass(curr, prev) {
    if (curr === null || curr === undefined || prev === null || prev === undefined) return "delta-flat";
    const d = Number(curr) - Number(prev);
    if (Math.abs(d) < 0.05) return "delta-flat";
    return d > 0 ? "delta-up" : "delta-down";
  }

  function fmtLocalTime(iso) {
    if (!iso) return "Unknown";
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return iso;
      return d.toLocaleString("en-US", {
        timeZone: "America/Toronto",
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short"
      });
    } catch {
      return iso;
    }
  }

  function normRel(r) {
    return (r || "medium").toLowerCase().replace(/[\s-]+/g, "_");
  }

  function relLabel(r) {
    const map = {
      high: "High rel.",
      medium_high: "Med-High rel.",
      medium: "Medium rel.",
      low_medium: "Low-Med rel.",
      low: "Low rel."
    };
    return map[normRel(r)] || r || "Unknown";
  }

  function relPillClass(r) {
    const k = normRel(r);
    if (k === "low") return "pill-warn";
    if (k === "low_medium") return "pill-warn";
    if (k === "high") return "pill-ok";
    return "";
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

  function mcPill(mc, includeScore = false) {
    if (!mc || !mc.level) return `<span class="pill">—</span>`;
    const lbl = mcLevelLabel(mc.level);
    const scorePart = includeScore && mc.score !== null && mc.score !== undefined ? ` (${mc.score})` : "";
    const tip = mc.reason ? ` title="${esc(mc.reason)}"` : "";
    return `<span class="pill ${mcPillClass(mc.level)}"${tip}>${esc(lbl)}${esc(scorePart)}</span>`;
  }

  function formatMcFactors(factors) {
    if (!factors || typeof factors !== "object") return "";
    const knownOrder = [
      ["source_reliability", "Source reliability", (v) => relLabel(v)],
      ["series_count", "Sub-series", (v) => String(v)],
      ["primary_obs_count", "Primary obs.", (v) => String(v)],
      ["data_age_days", "Freshness", (v, f) => {
        const age = v === null || v === undefined ? "—" : `${v}d`;
        return f.is_stale ? `Stale (${age})` : `Fresh (${age})`;
      }],
      ["reporting_status", "Reporting", (v) => String(v || "—").replace(/_/g, " ")],
      ["data_status", "Data status", (v) => String(v || "—").replace(/_/g, " ")]
    ];
    const used = new Set(["is_stale"]);
    const items = [];
    for (const [key, label, fmt] of knownOrder) {
      if (factors[key] !== undefined) {
        used.add(key);
        items.push(`<div class="mc-factor-item"><div class="mc-factor-label">${esc(label)}</div><div class="mc-factor-val">${esc(fmt(factors[key], factors))}</div></div>`);
      }
    }
    for (const [k, v] of Object.entries(factors)) {
      if (used.has(k)) continue;
      items.push(`<div class="mc-factor-item"><div class="mc-factor-label">${esc(k.replace(/_/g, " "))}</div><div class="mc-factor-val">${esc(String(v))}</div></div>`);
    }
    return items.length ? `<div class="mc-factors-grid">${items.join("")}</div>` : "";
  }

  function dirPill(dir, accel) {
    const d = (dir || "unknown").toLowerCase();
    const accTag = accel ? " ↑↑" : "";
    if (d === "deteriorating") return `<span class="pill pill-danger">Deteriorating${accTag}</span>`;
    if (d === "improving") return `<span class="pill pill-ok">Improving</span>`;
    if (d === "stable") return `<span class="pill">Stable</span>`;
    return `<span class="pill">Awaiting</span>`;
  }

  function patternPill(status, isCascading) {
    const s = (status || "inactive").toLowerCase();
    if (s === "triggered") {
      return `<span class="pill pill-danger">${isCascading ? "Triggered · Cascading" : "Triggered"}</span>`;
    }
    if (s === "watch_unconfirmed") return `<span class="pill pill-warn">Watch (Unconfirmed)</span>`;
    if (s === "watch_incomplete") return `<span class="pill pill-warn">Watch (Incomplete)</span>`;
    if (s === "watch") return `<span class="pill pill-warn">Watch</span>`;
    return `<span class="pill">Inactive</span>`;
  }

  function extractScoreObj(ind, key) {
    if (!ind.scores) return null;
    const raw = ind.scores[key];
    if (raw === null || raw === undefined) return null;
    if (typeof raw === "number") {
      return { value: raw, inputs: ind.score_breakdown || {} };
    }
    if (typeof raw === "object" && raw.value !== undefined) {
      return { value: raw.value, inputs: raw.inputs || ind.score_breakdown || {} };
    }
    return null;
  }

  function scoreValue(raw) {
    if (raw === null || raw === undefined) return null;
    if (typeof raw === "object") return raw.value ?? null;
    const n = Number(raw);
    return Number.isNaN(n) ? null : n;
  }

  function checkpointDate(cp) {
    return (cp && (cp.as_of_date || cp.date)) || "";
  }

  function checkpointScore(cp, key) {
    if (!cp) return null;
    const nested = cp.headline ? scoreValue(cp.headline[key]) : null;
    if (nested !== null && nested !== undefined) return nested;
    return scoreValue(cp[key]);
  }

  function coverageCount(cp) {
    const cov = cp && cp.coverage;
    if (cov === null || cov === undefined) return null;
    if (typeof cov === "number") return cov;
    return cov.scored ?? cov.priority_15_scored_ok ?? null;
  }

  function normalizeCheckpoint(cp) {
    const date = checkpointDate(cp);
    const headline = {
      severity: checkpointScore(cp, "severity"),
      systemic_risk: checkpointScore(cp, "systemic_risk"),
      urgency: checkpointScore(cp, "urgency")
    };
    return {
      ...cp,
      as_of_date: date,
      date,
      headline,
      severity: headline.severity,
      systemic_risk: headline.systemic_risk,
      urgency: headline.urgency,
      patterns_triggered: cp.patterns_triggered || [],
      patterns_watch_any: cp.patterns_watch_any || [],
      key_indicators: cp.key_indicators || {}
    };
  }

  function normalizeAnnotation(raw) {
    if (!raw) return null;
    if (typeof raw === "string") return { date: "", label: raw };
    const date = raw.date || raw.as_of_date || raw.at || "";
    const label = raw.label || raw.title || raw.text || raw.name || raw.note || date;
    if (!date && !label) return null;
    return { date, label, kind: raw.kind || "", detail: raw.detail || "" };
  }

  function normalizeTimeline(raw) {
    if (!raw) return { source: null, generated_at: null, checkpoints: [], annotations: [] };
    const rows = Array.isArray(raw) ? raw : (raw.checkpoints || raw.history || []);
    const checkpoints = rows
      .filter((cp) => cp && (cp.as_of_date || cp.date))
      .map(normalizeCheckpoint)
      .sort((a, b) => String(a.as_of_date).localeCompare(String(b.as_of_date)));
    const annotations = (Array.isArray(raw) ? [] : (raw.annotations || []))
      .map(normalizeAnnotation)
      .filter(Boolean);
    return {
      source: Array.isArray(raw) ? null : (raw.source || null),
      generated_at: Array.isArray(raw) ? null : (raw.generated_at || null),
      checkpoints,
      annotations
    };
  }

  function normalizeData(raw) {
    const snapshot = raw.snapshot || raw;
    const forecast = raw.forecast || null;

    const rawExcerpts = snapshot.verified_excerpts || snapshot.recent_events || [];
    const excerpts = rawExcerpts.map((e, idx) => ({
      id: e.excerpt_id || e.event_id || `exc_${idx}`,
      source: e.source_type || e.source || "public",
      title: e.title || "",
      date: e.published_at || e.published_date || "",
      url: e.url || "",
      text: e.excerpt_text || e.summary || "",
      related: e.related_indicator_ids || e.indicator_tags || [],
      reliability: e.reliability || "low"
    }));

    const indicators = (snapshot.indicators || []).map((ind) => {
      const subSeries = (ind.sub_series || ind.series || []).map((s) => ({
        series_id: s.series_id || s.subseries_id || "",
        label: s.label || s.name || s.series_id || "",
        unit: s.unit || ind.unit || "",
        current_value: s.current_value,
        observation_date: s.observation_date || s.current_date || "",
        previous_value: s.previous_value ?? s.prev_value ?? null,
        delta_1y_pct: s.delta_1y_pct ?? s.change_1y_pct ?? null,
        delta_5y_pct: s.delta_5y_pct ?? s.change_5y_pct ?? null,
        historical_avg: s.historical_avg ?? s.hist_avg ?? null,
        level_percentile: s.level_percentile ?? s.hist_percentile ?? null,
        coverage_pct: s.coverage_pct ?? null,
        source_name: s.source_name || "",
        source_url: s.source_url || "",
        cadence: s.cadence || "",
        is_primary: Boolean(s.is_primary),
        direction: s.direction || "unknown",
        accelerating: Boolean(s.accelerating),
        is_stale: Boolean(s.is_stale),
        staleness_reason: s.staleness_reason || null,
        data_age_days: s.data_age_days ?? null,
        history_points: s.history_points || s.history_series || []
      }));

      const primary = subSeries.find((s) => s.series_id === ind.primary_series_id) ||
        subSeries.find((s) => s.is_primary) ||
        subSeries[0] || null;

      const dataStatus = ind.data_status ||
        (ind.source_class === "event_rubric" && ind.current_value === null ? "awaiting_llm_rubric" : "ok");

      const sev = extractScoreObj(ind, "severity");
      const sys = extractScoreObj(ind, "systemic_risk");
      const urg = extractScoreObj(ind, "urgency");

      return {
        indicator_id: ind.indicator_id,
        watchlist_number: ind.watchlist_number ?? ind.watchlist_num ?? 999,
        name: ind.name || ind.indicator_id,
        category: ind.category || "",
        tier: ind.tier ?? 0,
        is_priority_15: Boolean(ind.is_priority_15),
        source_class: ind.source_class || "live_quant",
        data_status: dataStatus,
        direction: ind.direction || (primary ? primary.direction : "unknown"),
        accelerating: Boolean(ind.accelerating || (primary && primary.accelerating)),
        reliability: normRel(ind.reliability),
        is_stale: Boolean(ind.is_stale || (primary && primary.is_stale)),
        staleness_reason: ind.staleness_reason || (primary && primary.staleness_reason) || null,
        data_age_days: ind.data_age_days ?? (primary && primary.data_age_days) ?? null,
        reporting_status: ind.reporting_status || "not_applicable",
        confidence_cap: ind.confidence_cap || null,
        measurement_confidence: ind.measurement_confidence || null,
        raw_candidate_count: ind.raw_candidate_count ?? 0,
        current_value: ind.current_value ?? (primary ? primary.current_value : null),
        observation_date: ind.observation_date || ind.current_date || (primary ? primary.observation_date : ""),
        unit: ind.unit || (primary ? primary.unit : ""),
        delta_1y_pct: primary ? primary.delta_1y_pct : null,
        delta_5y_pct: primary ? primary.delta_5y_pct : null,
        history_points: primary ? primary.history_points : [],
        sub_series: subSeries,
        scores: { severity: sev, systemic_risk: sys, urgency: urg },
        evidence_items: ind.evidence_items || []
      };
    }).sort((a, b) => a.watchlist_number - b.watchlist_number);

    const patterns = snapshot.patterns || [];

    return { snapshot, forecast, indicators, patterns, excerpts };
  }

  function buildSparklineSvg(points, width = 88, height = 24, stroke = "#1d4ed8") {
    const valid = (points || []).filter((p) => p && p.value !== null && p.value !== undefined && !Number.isNaN(Number(p.value)));
    if (valid.length < 2) {
      return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><line x1="2" y1="${height / 2}" x2="${width - 2}" y2="${height / 2}" stroke="#d1d5db" stroke-dasharray="2 2"/></svg>`;
    }
    const vals = valid.map((p) => Number(p.value));
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = max - min || 1;
    const pad = 3;
    const coords = vals.map((v, i) => {
      const x = pad + (i / (vals.length - 1)) * (width - pad * 2);
      const y = height - pad - ((v - min) / span) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const last = coords[coords.length - 1].split(",");
    return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true">
      <polyline fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" points="${coords.join(" ")}" />
      <circle cx="${last[0]}" cy="${last[1]}" r="2.2" fill="${stroke}" />
    </svg>`;
  }

  function usesDrawer() {
    return state.layout === "brief" || window.innerWidth < 1024;
  }

  function liveAsOfDate() {
    const iso = state.snapshot && state.snapshot.generated_at;
    return iso ? String(iso).slice(0, 10) : "";
  }

  function visibleCheckpoints() {
    const rows = state.timelineCheckpoints || [];
    if (state.timelineRange === "all") return rows;
    return rows.filter((cp) => checkpointDate(cp) >= "2016-01-01");
  }

  function precedingCheckpoint() {
    const rows = state.timelineCheckpoints || [];
    if (!rows.length) return null;
    const liveDate = liveAsOfDate();
    for (let i = rows.length - 1; i >= 0; i -= 1) {
      const d = checkpointDate(rows[i]);
      if (!liveDate || d !== liveDate) return rows[i];
    }
    return rows.length >= 2 ? rows[rows.length - 2] : null;
  }

  function patternName(num) {
    const found = state.patterns.find((p) => Number(p.pattern_number) === Number(num));
    return found ? `P${num} ${found.name}` : `P${num}`;
  }

  function livePatternSets() {
    const triggered = [];
    const watch = [];
    for (const p of state.patterns) {
      const n = p.pattern_number;
      if (p.status === "triggered") triggered.push(n);
      if (p.status && p.status !== "inactive") watch.push(n);
    }
    return { triggered, watch };
  }

  function miniBar(lbl, v) {
    const w = v === null || v === undefined ? 0 : Math.max(0, Math.min(100, Number(v)));
    return `<div class="mini-bar-row"><span>${lbl}</span><div class="mini-track"><div class="mini-fill" style="width:${w}%"></div></div><span>${v === null || v === undefined ? "—" : Math.round(v)}</span></div>`;
  }

  function indicatorBadges(i) {
    return [
      dirPill(i.direction, i.accelerating),
      `<span class="pill ${relPillClass(i.reliability)}">${esc(relLabel(i.reliability))}</span>`,
      i.is_stale ? `<span class="pill pill-warn">Stale</span>` : "",
      i.reporting_status === "reporting_change" ? `<span class="pill pill-warn">Reporting shift</span>` : ""
    ].filter(Boolean).join(" ");
  }

  const SORT_KEYS = new Set([
    "watchlist",
    "severity",
    "systemic_risk",
    "urgency",
    "measure_confidence",
    "status",
    "delta_1y",
    "name"
  ]);
  const SCORE_SORT_KEYS = ["severity", "systemic_risk", "urgency"];
  const MC_LEVEL_RANK = { high: 3, medium: 2, low: 1 };

  function defaultSortDir(key) {
    return key === "watchlist" || key === "name" ? "asc" : "desc";
  }

  function isMissingNumber(v) {
    return v === null || v === undefined || Number.isNaN(Number(v));
  }

  function numericOrNull(v) {
    return isMissingNumber(v) ? null : Number(v);
  }

  function watchlistSortRank(ind) {
    if (ind.is_priority_15 && Number.isFinite(Number(ind.watchlist_number)) && Number(ind.watchlist_number) < 999) {
      return Number(ind.watchlist_number);
    }
    return 1000;
  }

  function compareWatchlistOrder(a, b) {
    const rankDiff = watchlistSortRank(a) - watchlistSortRank(b);
    if (rankDiff) return rankDiff;
    return String(a.indicator_id || "").localeCompare(String(b.indicator_id || ""), "en", { numeric: true, sensitivity: "base" });
  }

  function scoreSortValue(ind, key) {
    const sc = ind.scores && ind.scores[key];
    if (!sc) return null;
    return numericOrNull(sc.value);
  }

  function measureConfidenceSortValue(ind) {
    const mc = ind.measurement_confidence;
    if (!mc) return null;
    const score = numericOrNull(mc.score);
    if (score !== null) return score;
    const level = String(mc.level || "").toLowerCase();
    return MC_LEVEL_RANK[level] ?? null;
  }

  function statusSortRank(ind) {
    if (ind.data_status === "awaiting_llm_rubric") return 1;
    const dir = String(ind.direction || "unknown").toLowerCase();
    if (dir === "deteriorating") return ind.accelerating ? 5 : 4;
    if (dir === "stable") return 3;
    if (dir === "improving") return 2;
    return 1;
  }

  function compareNullableNumber(aVal, bVal, dir) {
    const aMissing = aVal === null;
    const bMissing = bVal === null;
    if (aMissing && bMissing) return 0;
    if (aMissing) return 1;
    if (bMissing) return -1;
    return dir === "asc" ? aVal - bVal : bVal - aVal;
  }

  function compareSeverityDesc(a, b) {
    return compareNullableNumber(scoreSortValue(a, "severity"), scoreSortValue(b, "severity"), "desc");
  }

  function compareIndicators(a, b) {
    const key = SORT_KEYS.has(state.sortKey) ? state.sortKey : "watchlist";
    const dir = state.sortDir === "asc" ? "asc" : "desc";
    let cmp = 0;

    if (key === "watchlist") {
      cmp = compareWatchlistOrder(a, b);
      return dir === "asc" ? cmp : -cmp;
    }

    if (key === "name") {
      cmp = String(a.name || "").localeCompare(String(b.name || ""), "en", { sensitivity: "base" });
      if (cmp) return dir === "asc" ? cmp : -cmp;
      return compareWatchlistOrder(a, b);
    }

    if (key === "severity" || key === "systemic_risk" || key === "urgency") {
      cmp = compareNullableNumber(scoreSortValue(a, key), scoreSortValue(b, key), dir);
      return cmp || compareWatchlistOrder(a, b);
    }

    if (key === "measure_confidence") {
      cmp = compareNullableNumber(measureConfidenceSortValue(a), measureConfidenceSortValue(b), dir);
      return cmp || compareWatchlistOrder(a, b);
    }

    if (key === "delta_1y") {
      cmp = compareNullableNumber(numericOrNull(a.delta_1y_pct), numericOrNull(b.delta_1y_pct), dir);
      return cmp || compareWatchlistOrder(a, b);
    }

    if (key === "status") {
      const aRank = statusSortRank(a);
      const bRank = statusSortRank(b);
      cmp = dir === "asc" ? aRank - bRank : bRank - aRank;
      if (cmp) return cmp;
      cmp = compareSeverityDesc(a, b);
      return cmp || compareWatchlistOrder(a, b);
    }

    return compareWatchlistOrder(a, b);
  }

  function sortWatchlist(rows) {
    return [...rows].sort(compareIndicators);
  }

  function headerSortKey(thKey) {
    if (thKey === "scores") {
      return SCORE_SORT_KEYS.includes(state.sortKey) ? state.sortKey : null;
    }
    return thKey;
  }

  function syncSortControls() {
    const select = document.getElementById("filter-sort");
    const dirBtn = document.getElementById("filter-sort-dir");
    if (select && select.value !== state.sortKey) select.value = state.sortKey;
    if (dirBtn) {
      const ascending = state.sortDir === "asc";
      dirBtn.textContent = ascending ? "↑" : "↓";
      dirBtn.title = ascending ? "Ascending" : "Descending";
      dirBtn.setAttribute("aria-label", ascending ? "Ascending" : "Descending");
      dirBtn.dataset.dir = state.sortDir;
    }

    document.querySelectorAll(".watchlist-table th.sortable").forEach((th) => {
      const thKey = th.dataset.sort;
      const activeKey = headerSortKey(thKey);
      const isActive = thKey === "scores"
        ? SCORE_SORT_KEYS.includes(state.sortKey)
        : state.sortKey === thKey;
      const ariaSort = isActive ? (state.sortDir === "asc" ? "ascending" : "descending") : "none";
      th.setAttribute("aria-sort", ariaSort);
      const ind = th.querySelector(".sort-ind");
      if (ind) {
        if (!isActive) {
          ind.textContent = "";
        } else {
          const arrow = state.sortDir === "asc" ? "▲" : "▼";
          if (thKey === "scores" && activeKey === "systemic_risk") ind.textContent = `Sys ${arrow}`;
          else if (thKey === "scores" && activeKey === "urgency") ind.textContent = `Urg ${arrow}`;
          else if (thKey === "scores") ind.textContent = `Sev ${arrow}`;
          else ind.textContent = arrow;
        }
      }
    });
  }

  function setWatchlistSort(key, dir, rerender = true) {
    state.sortKey = SORT_KEYS.has(key) ? key : "watchlist";
    state.sortDir = dir === "asc" || dir === "desc" ? dir : defaultSortDir(state.sortKey);
    syncSortControls();
    if (rerender) renderWatchlist();
  }

  function applyHeaderSort(thKey) {
    if (thKey === "scores") {
      const idx = SCORE_SORT_KEYS.indexOf(state.sortKey);
      const next = idx === -1 ? "severity" : SCORE_SORT_KEYS[(idx + 1) % SCORE_SORT_KEYS.length];
      setWatchlistSort(next, defaultSortDir(next));
      return;
    }
    if (!SORT_KEYS.has(thKey)) return;
    if (state.sortKey === thKey) {
      setWatchlistSort(thKey, state.sortDir === "asc" ? "desc" : "asc");
      return;
    }
    setWatchlistSort(thKey, defaultSortDir(thKey));
  }

  function filteredWatchlist() {
    const base = state.watchlistScope === "priority15"
      ? state.indicators.filter((i) => i.is_priority_15)
      : state.indicators;
    const q = state.search.trim().toLowerCase();
    let filtered = base.filter((i) => {
      if (state.tier !== "all" && String(i.tier) !== state.tier) return false;
      if (state.direction !== "all" && i.direction !== state.direction) return false;
      if (state.quality === "stale" && !i.is_stale) return false;
      if (state.quality === "low" && i.reliability !== "low") return false;
      if (state.quality === "awaiting" && i.data_status !== "awaiting_llm_rubric") return false;
      if (q) {
        const hay = `${i.name} ${i.indicator_id} ${i.category} ${i.sub_series.map((s) => s.series_id).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return { base, filtered };
  }

  function syncSelectionState() {
    document.querySelectorAll("[data-ind-id]").forEach((node) => {
      const selected = state.selected.type === "indicator" && node.dataset.indId === state.selected.id;
      node.classList.toggle("selected", selected);
      if (node.hasAttribute("aria-pressed")) node.setAttribute("aria-pressed", selected ? "true" : "false");
    });
    document.querySelectorAll("[data-pattern-id]").forEach((node) => {
      const selected = state.selected.type === "pattern" && node.dataset.patternId === state.selected.id;
      node.classList.toggle("selected", selected);
      node.setAttribute("aria-pressed", selected ? "true" : "false");
    });
  }

  function selectItem(type, id, openDrawer) {
    if (openDrawer && usesDrawer() && !state.inspectorOpen && !state.drawerReturnFocus) state.drawerReturnFocus = document.activeElement;
    state.selected = { type, id };
    syncSelectionState();
    renderInspector(Boolean(openDrawer));
  }

  function renderHeader() {
    const metaEl = document.getElementById("header-meta");
    const discEl = document.getElementById("disclaimer-bar");
    const total = state.indicators.length;
    const staleCount = state.indicators.filter((i) => i.is_stale).length;
    const awaitingCount = state.indicators.filter((i) => i.data_status === "awaiting_llm_rubric").length;
    const mode = state.forecast
      ? (state.forecast.generation_mode === "llm"
        ? `LLM (${state.forecast.provider_meta?.provider || "live"})`
        : "Deterministic fallback (LLM=none)")
      : (state.patterns.length ? "Scored snapshot" : "Step 2 data preview (awaiting Step 3/4)");

    metaEl.innerHTML = [
      `<span class="pill pill-accent">${esc(mode)}</span>`,
      `<span class="pill">Updated ${esc(fmtLocalTime(state.snapshot.generated_at))}</span>`,
      `<span class="pill">${total} indicators · ${staleCount} stale · ${awaitingCount} awaiting rubric</span>`
    ].join("");

    if (state.forecast && state.forecast.disclaimer) {
      discEl.textContent = state.forecast.disclaimer;
    }
  }

  function getSystemScoreSummary(key) {
    if (!state.snapshot) return { value: null, contributors: [] };
    const ss = state.snapshot.summary_scores || state.snapshot.system_scores;
    if (ss && ss[key] !== undefined) {
      const obj = ss[key];
      if (typeof obj === "number") return { value: obj, contributors: [] };
      const contribs = (obj.top_contributors || []).map((c) => {
        if (typeof c === "string") return c;
        return `${c.name || c.indicator_id} (${Number(c.value).toFixed(1)})`;
      });
      return { value: obj.value, contributors: contribs };
    }
    const scored = state.indicators
      .map((i) => ({ ind: i, sc: i.scores[key] }))
      .filter((x) => x.sc && x.sc.value !== null && x.sc.value !== undefined);
    if (!scored.length) return { value: null, contributors: [] };
    const avg = scored.reduce((acc, x) => acc + Number(x.sc.value), 0) / scored.length;
    const top = scored
      .sort((a, b) => b.sc.value - a.sc.value)
      .slice(0, 3)
      .map((x) => `${x.ind.is_priority_15 ? `#${x.ind.watchlist_number}` : x.ind.indicator_id} ${x.ind.name} (${Number(x.sc.value).toFixed(0)})`);
    return { value: avg, contributors: top };
  }

  function scoreBarClass(v) {
    if (v === null || v === undefined) return "low";
    if (v >= 65) return "high";
    if (v >= 40) return "med";
    return "low";
  }

  function renderScoreBlock(gridId, drawerId) {
    const grid = document.getElementById(gridId);
    const drawer = document.getElementById(drawerId);
    if (!grid || !drawer) return;

    const defs = [
      { key: "severity", label: "Severity", sub: "Damage of current state (stress-scaled)" },
      { key: "systemic_risk", label: "Systemic Risk", sub: "Structural vulnerability (not collapse probability)" },
      { key: "urgency", label: "Urgency", sub: "Speed & acceleration of deterioration" }
    ];

    grid.innerHTML = defs.map((d) => {
      const s = getSystemScoreSummary(d.key);
      const active = state.activeScoreDrawer === d.key ? "active" : "";
      const valStr = s.value === null ? "—" : Number(s.value).toFixed(1);
      const pct = s.value === null ? 0 : Math.max(0, Math.min(100, Number(s.value)));
      const contrib = s.contributors.length
        ? `Top drivers: ${s.contributors.join(" · ")}`
        : "Awaiting Step 3 deterministic scoring output";
      return `
        <button type="button" class="score-card ${active}" data-score-key="${d.key}">
          <div class="score-card-top">
            <div>
              <div class="score-label">${esc(d.label)}</div>
              <div class="score-sub">${esc(d.sub)}</div>
            </div>
            <div class="score-value">${esc(valStr)}<span> / 100</span></div>
          </div>
          <div class="score-bar-track"><div class="score-bar-fill ${scoreBarClass(s.value)}" style="width:${pct}%"></div></div>
          <div class="score-contributors">${esc(contrib)}</div>
        </button>`;
    }).join("");

    grid.querySelectorAll(".score-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.scoreKey;
        state.activeScoreDrawer = state.activeScoreDrawer === k ? null : k;
        renderScores();
      });
    });

    if (!state.activeScoreDrawer) {
      drawer.classList.add("hidden");
      return;
    }

    const activeDef = defs.find((d) => d.key === state.activeScoreDrawer);
    const domainScores = state.snapshot.domain_scores || null;
    const topInds = state.indicators
      .map((i) => ({ ind: i, sc: i.scores[state.activeScoreDrawer] }))
      .filter((x) => x.sc && x.sc.value !== null)
      .sort((a, b) => b.sc.value - a.sc.value)
      .slice(0, 6);

    drawer.classList.remove("hidden");
    if (!domainScores && !topInds.length) {
      drawer.innerHTML = `<div class="notice-box"><strong>${esc(activeDef.label)} breakdown:</strong> Deterministic Step 3 scores have not been written yet. Once <code>data/scored_snapshot_v1.json</code> is generated, this drawer shows domain rollups and per-indicator formula inputs.</div>`;
      return;
    }

    let html = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
      <strong>${esc(activeDef.label)} · Component &amp; Domain Breakdown</strong>
      <button type="button" class="seg-btn active close-score-drawer">Close</button>
    </div>`;

    if (domainScores) {
      html += `<div class="score-drawer-grid">` + Object.entries(domainScores).map(([dom, vals]) => `
        <div class="domain-chip">
          <div class="kv-label">${esc(dom.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase()))}</div>
          <div class="kv-val">${fmtNum(vals[state.activeScoreDrawer])} / 100</div>
        </div>`).join("") + `</div>`;
    }

    if (topInds.length) {
      html += `<div class="score-drawer-grid">` + topInds.map(({ ind, sc }) => `
        <div class="domain-chip">
          <div class="kv-label">${ind.is_priority_15 ? `#${ind.watchlist_number}` : esc(ind.indicator_id)} ${esc(ind.name)}</div>
          <div class="kv-val">${Number(sc.value).toFixed(1)} / 100</div>
        </div>`).join("") + `</div>`;
    }

    drawer.innerHTML = html;
    drawer.querySelectorAll(".close-score-drawer").forEach((btn) => {
      btn.addEventListener("click", () => { state.activeScoreDrawer = null; renderScores(); });
    });
  }

  function renderScores() {
    renderScoreBlock("score-cards-grid", "score-drawer");
    renderScoreBlock("brief-score-cards-grid", "brief-score-drawer");
  }

  function renderWhatChanged() {
    const el = document.getElementById("what-changed");
    if (!el) return;
    const checkpoints = state.timelineCheckpoints || [];
    if (checkpoints.length < 2) {
      el.innerHTML = `<h2>What Changed</h2><div class="notice-box">Timeline history has fewer than 2 checkpoints, so score deltas are not shown yet.</div>`;
      return;
    }

    const prior = precedingCheckpoint();
    if (!prior) {
      el.innerHTML = `<h2>What Changed</h2><div class="notice-box">No earlier checkpoint with a different date is available for comparison.</div>`;
      return;
    }

    const live = {
      severity: getSystemScoreSummary("severity").value,
      systemic_risk: getSystemScoreSummary("systemic_risk").value,
      urgency: getSystemScoreSummary("urgency").value
    };
    const chips = [
      ["Severity", "severity"],
      ["Systemic Risk", "systemic_risk"],
      ["Urgency", "urgency"]
    ].map(([label, key]) => {
      const delta = fmtDelta(live[key], checkpointScore(prior, key));
      return `<div class="delta-chip">
        <div class="kv-label">${esc(label)}</div>
        <div class="kv-val ${deltaClass(live[key], checkpointScore(prior, key))}">${esc(delta)}</div>
        <div class="ind-sub">${esc(fmtScore(checkpointScore(prior, key)))} → ${esc(fmtScore(live[key]))}</div>
      </div>`;
    }).join("");

    const liveSets = livePatternSets();
    const priorTrig = new Set((prior.patterns_triggered || []).map(Number));
    const priorWatch = new Set((prior.patterns_watch_any || []).map(Number));
    const newTrig = liveSets.triggered.filter((n) => !priorTrig.has(Number(n)));
    const newWatch = liveSets.watch.filter((n) => !priorWatch.has(Number(n)) && !liveSets.triggered.includes(n));
    const fresh = state.indicators.filter((i) => !i.is_stale).length;
    const stale = state.indicators.filter((i) => i.is_stale).length;

    const patternBits = [];
    if (newTrig.length) patternBits.push(`Newly triggered: ${newTrig.map(patternName).join(", ")}`);
    if (newWatch.length) patternBits.push(`Newly on watch: ${newWatch.map(patternName).join(", ")}`);
    if (!patternBits.length) patternBits.push("No newly triggered or watch patterns versus the prior checkpoint.");

    el.innerHTML = `
      <h2>What Changed</h2>
      <div class="subtle-note">Live snapshot versus checkpoint ${esc(checkpointDate(prior))}. Scores stay separate; deltas are not a combined index.</div>
      <div class="what-changed-grid" style="margin-top:8px;">${chips}</div>
      <div class="what-changed-note">${esc(patternBits.join(" · "))}</div>
      <div class="what-changed-note">${fresh} fresh indicators · ${stale} stale indicators</div>`;
  }

  function timelineX(date, minT, spanT, padL, plotW) {
    const ts = Date.parse(date);
    if (Number.isNaN(ts)) return null;
    return padL + ((ts - minT) / spanT) * plotW;
  }

  function renderTimeline() {
    const chartEl = document.getElementById("timeline-chart");
    const readout = document.getElementById("timeline-readout");
    const slider = document.getElementById("timeline-slider");
    const badge = document.getElementById("timeline-mode-badge");
    if (!chartEl || !readout || !slider || !badge) return;

    const rows = visibleCheckpoints();
    const isLive = state.timelineIndex === null;
    badge.textContent = isLive ? "Live" : "Historical checkpoint";
    badge.className = isLive ? "pill pill-accent" : "pill pill-warn";

    if (!rows.length) {
      chartEl.innerHTML = `<div class="notice-box">No historical checkpoints are available for this range.</div>`;
      readout.innerHTML = "";
      slider.max = "0";
      slider.value = "0";
      return;
    }

    slider.min = "0";
    slider.max = String(rows.length - 1);
    const idx = isLive ? rows.length - 1 : Math.max(0, Math.min(rows.length - 1, state.timelineIndex));
    slider.value = String(idx);
    const selected = isLive ? null : rows[idx];

    const W = 720, H = 210, padL = 36, padR = 14, padT = 18, padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const dates = rows.map((cp) => Date.parse(checkpointDate(cp))).filter((ts) => !Number.isNaN(ts));
    const minT = Math.min(...dates);
    const maxT = Math.max(...dates);
    const spanT = maxT - minT || 1;

    const gridLines = [0, 25, 50, 75, 100].map((v) => {
      const y = padT + plotH - (v / 100) * plotH;
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#edf0f4" stroke-width="1"/>
              <text x="${padL - 6}" y="${y + 3}" text-anchor="end" font-size="10" fill="#647082">${v}</text>`;
    }).join("");

    const series = ["severity", "systemic_risk", "urgency"].map((key) => {
      const pts = rows.map((cp) => {
        const x = timelineX(checkpointDate(cp), minT, spanT, padL, plotW);
        const val = checkpointScore(cp, key);
        if (x === null || val === null || val === undefined) return null;
        const y = padT + plotH - (Math.max(0, Math.min(100, Number(val))) / 100) * plotH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).filter(Boolean);
      return `<polyline fill="none" stroke="${SCORE_COLORS[key]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${pts.join(" ")}"/>`;
    }).join("");

    const markerDate = isLive ? checkpointDate(rows[rows.length - 1]) : checkpointDate(selected);
    const markerX = timelineX(markerDate, minT, spanT, padL, plotW);
    const marker = markerX === null ? "" : `<line x1="${markerX.toFixed(1)}" y1="${padT}" x2="${markerX.toFixed(1)}" y2="${padT + plotH}" stroke="#94a3b8" stroke-dasharray="3 3"/>`;

    const annotations = (state.timelineAnnotations || []).filter((a) => a.date);
    const annotationMarks = annotations.map((ann) => {
      const x = timelineX(ann.date, minT, spanT, padL, plotW);
      if (x === null || x < padL - 1 || x > W - padR + 1) return "";
      return `<g>
        <line x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${padT + plotH}" stroke="#c4b5a0" stroke-width="1"/>
        <circle cx="${x.toFixed(1)}" cy="${padT + 4}" r="3" fill="#b45309"/>
      </g>`;
    }).join("");

    const startYr = new Date(minT).getUTCFullYear();
    const endYr = new Date(maxT).getUTCFullYear();
    const midYr = Math.round((startYr + endYr) / 2);

    const legend = `
      <div class="chart-legend">
        <span class="legend-item"><span class="legend-dot" style="background:${SCORE_COLORS.severity}"></span>Severity</span>
        <span class="legend-item"><span class="legend-dot" style="background:${SCORE_COLORS.systemic_risk}"></span>Systemic Risk</span>
        <span class="legend-item"><span class="legend-dot" style="background:${SCORE_COLORS.urgency}"></span>Urgency</span>
      </div>`;

    const annotationList = annotations.length
      ? `<div class="timeline-annotation-list">${annotations.map((a) => `<span class="pill">${esc(a.date)} · ${esc(a.label)}</span>`).join("")}</div>`
      : "";

    chartEl.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="max-height:230px;display:block;" role="img" aria-label="Historical Severity, Systemic Risk, and Urgency">
        ${gridLines}
        ${annotationMarks}
        ${series}
        ${marker}
        <text x="${padL}" y="${H - 6}" font-size="10" fill="#647082">${startYr}</text>
        <text x="${padL + plotW / 2}" y="${H - 6}" text-anchor="middle" font-size="10" fill="#647082">${midYr}</text>
        <text x="${W - padR}" y="${H - 6}" text-anchor="end" font-size="10" fill="#647082">${endYr}</text>
      </svg>
      ${legend}
      ${annotationList}`;

    if (isLive) {
      const liveScores = {
        severity: getSystemScoreSummary("severity").value,
        systemic_risk: getSystemScoreSummary("systemic_risk").value,
        urgency: getSystemScoreSummary("urgency").value
      };
      const scored = state.indicators.filter((i) => i.is_priority_15 && i.data_status === "ok").length;
      const liveSets = livePatternSets();
      readout.innerHTML = `
        <div class="timeline-score-row">
          <div class="delta-chip"><div class="kv-label">As of</div><div class="kv-val">${esc(liveAsOfDate() || "Live")}</div></div>
          <div class="delta-chip"><div class="kv-label">Coverage</div><div class="kv-val">${scored} / 15 scored</div></div>
          <div class="delta-chip"><div class="kv-label">Mode</div><div class="kv-val">Live snapshot</div></div>
        </div>
        <div class="timeline-score-row">
          <div class="delta-chip"><div class="kv-label">Severity</div><div class="kv-val">${esc(fmtScore(liveScores.severity))} / 100</div></div>
          <div class="delta-chip"><div class="kv-label">Systemic Risk</div><div class="kv-val">${esc(fmtScore(liveScores.systemic_risk))} / 100</div></div>
          <div class="delta-chip"><div class="kv-label">Urgency</div><div class="kv-val">${esc(fmtScore(liveScores.urgency))} / 100</div></div>
        </div>
        <div class="what-changed-note">Triggered: ${liveSets.triggered.length ? liveSets.triggered.map(patternName).join(", ") : "none"} · Watch: ${liveSets.watch.length ? liveSets.watch.map(patternName).join(", ") : "none"}</div>`;
      return;
    }

    const keys = selected.key_indicators || {};
    const keyRows = Object.entries(keys).map(([id, row]) => {
      const val = row && row.current_value !== null && row.current_value !== undefined ? fmtNum(row.current_value) : "—";
      return `<div class="timeline-key-item"><span>${esc(id)} ${esc(row.name || "")}</span><strong class="num">${esc(val)}</strong></div>`;
    }).join("");
    const trig = (selected.patterns_triggered || []).map(patternName);
    const watch = (selected.patterns_watch_any || []).map(patternName);
    const cov = coverageCount(selected);

    readout.innerHTML = `
      <div class="timeline-score-row">
        <div class="delta-chip"><div class="kv-label">As of</div><div class="kv-val">${esc(checkpointDate(selected))}</div></div>
        <div class="delta-chip"><div class="kv-label">Coverage</div><div class="kv-val">${cov === null ? "—" : `${cov} / 15 scored`}</div></div>
        <div class="delta-chip"><div class="kv-label">Mode</div><div class="kv-val">Historical checkpoint</div></div>
      </div>
      <div class="timeline-score-row">
        <div class="delta-chip"><div class="kv-label">Severity</div><div class="kv-val">${esc(fmtScore(checkpointScore(selected, "severity")))} / 100</div></div>
        <div class="delta-chip"><div class="kv-label">Systemic Risk</div><div class="kv-val">${esc(fmtScore(checkpointScore(selected, "systemic_risk")))} / 100</div></div>
        <div class="delta-chip"><div class="kv-label">Urgency</div><div class="kv-val">${esc(fmtScore(checkpointScore(selected, "urgency")))} / 100</div></div>
      </div>
      <div class="what-changed-note">Triggered: ${trig.length ? trig.join(", ") : "none"} · Watch: ${watch.length ? watch.join(", ") : "none"}</div>
      <div class="timeline-key-list">${keyRows || `<div class="subtle-note">No key indicator values on this checkpoint.</div>`}</div>`;
  }

  function renderComparisonChart() {
    const controlsEl = document.getElementById("chart-controls");
    const chartEl = document.getElementById("comparison-chart");
    if (!controlsEl || !chartEl) return;

    const eligible = state.indicators.filter((i) => (i.history_points || []).length >= 2);
    if (!eligible.length) {
      controlsEl.innerHTML = "";
      chartEl.innerHTML = `<div class="notice-box">No multi-point historical series available to plot yet.</div>`;
      return;
    }

    if (!state.compareIds.length) {
      state.compareIds = eligible.slice(0, 3).map((i) => i.indicator_id);
    }

    controlsEl.innerHTML = [0, 1, 2].map((slot) => {
      const currentId = state.compareIds[slot] || "";
      const opts = [`<option value="">None</option>`].concat(
        eligible.map((i) => `<option value="${esc(i.indicator_id)}" ${i.indicator_id === currentId ? "selected" : ""}>${i.is_priority_15 ? `#${i.watchlist_number}` : esc(i.indicator_id)} ${esc(i.name.slice(0, 28))}</option>`)
      );
      return `<select data-slot="${slot}" aria-label="Comparison series ${slot + 1}">${opts.join("")}</select>`;
    }).join("");

    controlsEl.querySelectorAll("select").forEach((sel) => {
      sel.addEventListener("change", () => {
        const slot = Number(sel.dataset.slot);
        state.compareIds[slot] = sel.value;
        renderComparisonChart();
      });
    });

    const chosen = state.compareIds
      .map((id, idx) => ({ ind: eligible.find((i) => i.indicator_id === id), color: SERIES_COLORS[idx] }))
      .filter((x) => x.ind);

    if (!chosen.length) {
      chartEl.innerHTML = `<div class="notice-box">Select at least one indicator above to compare trends.</div>`;
      return;
    }

    const W = 680, H = 195, padL = 36, padR = 14, padT = 14, padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const allDates = [];
    chosen.forEach(({ ind }) => {
      ind.history_points.forEach((p) => {
        const ts = Date.parse(p.date);
        if (!Number.isNaN(ts)) allDates.push(ts);
      });
    });
    const minT = Math.min(...allDates);
    const maxT = Math.max(...allDates);
    const spanT = maxT - minT || 1;

    const gridLines = [0, 25, 50, 75, 100].map((v) => {
      const y = padT + plotH - (v / 100) * plotH;
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#edf0f4" stroke-width="1"/>
              <text x="${padL - 6}" y="${y + 3}" text-anchor="end" font-size="10" fill="#647082">${v}</text>`;
    }).join("");

    const polylines = chosen.map(({ ind, color }) => {
      const pts = ind.history_points
        .map((p) => ({ ts: Date.parse(p.date), val: Number(p.value) }))
        .filter((p) => !Number.isNaN(p.ts) && !Number.isNaN(p.val))
        .sort((a, b) => a.ts - b.ts);
      const vals = pts.map((p) => p.val);
      const mn = Math.min(...vals);
      const mx = Math.max(...vals);
      const sp = mx - mn || 1;
      const str = pts.map((p) => {
        const x = padL + ((p.ts - minT) / spanT) * plotW;
        const norm = ((p.val - mn) / sp) * 100;
        const y = padT + plotH - (norm / 100) * plotH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(" ");
      return `<polyline fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${str}"/>`;
    }).join("");

    const startYr = new Date(minT).getUTCFullYear();
    const endYr = new Date(maxT).getUTCFullYear();
    const midYr = Math.round((startYr + endYr) / 2);

    const legend = chosen.map(({ ind, color }) => `
      <span class="legend-item">
        <span class="legend-dot" style="background:${color}"></span>
        ${ind.is_priority_15 ? `#${ind.watchlist_number}` : esc(ind.indicator_id)} ${esc(ind.name)} (${fmtNum(ind.current_value, ind.unit)})
      </span>`).join("");

    chartEl.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="max-height:220px;display:block;">
        ${gridLines}
        ${polylines}
        <text x="${padL}" y="${H - 6}" font-size="10" fill="#647082">${startYr}</text>
        <text x="${padL + plotW / 2}" y="${H - 6}" text-anchor="middle" font-size="10" fill="#647082">${midYr}</text>
        <text x="${W - padR}" y="${H - 6}" text-anchor="end" font-size="10" fill="#647082">${endYr}</text>
      </svg>
      <div class="chart-legend">${legend}</div>`;
  }

  function patternRowsHtml(filterMode) {
    if (!state.patterns.length) {
      return `<div class="notice-box" style="grid-column:1/-1;">Awaiting Step 3 warning pattern evaluation (<code>scoring/</code>). All 10 simultaneous-deterioration rules will appear here with <code>triggered</code>, <code>watch</code>, <code>watch_unconfirmed</code>, and <code>watch_incomplete</code> statuses.</div>`;
    }
    const order = { triggered: 0, watch_unconfirmed: 1, watch_incomplete: 2, watch: 3, inactive: 4 };
    const sorted = [...state.patterns].sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));
    const shown = filterMode === "active" ? sorted.filter((p) => p.status !== "inactive") : sorted;
    if (!shown.length) {
      return `<div class="notice-box" style="grid-column:1/-1;">No warning patterns are currently Triggered or on Watch. Switch to <strong>All 10</strong> to inspect inactive patterns.</div>`;
    }
    return shown.map((p) => {
      const sel = state.selected.type === "pattern" && state.selected.id === p.pattern_id ? "selected" : "";
      const comps = p.components || [];
      const detCount = p.deteriorating_count ?? comps.filter((c) => c.deteriorating).length;
      const totCount = p.total_components ?? comps.length;
      const cap = p.confidence_cap ? `<span class="pill">Conf. cap: ${esc(p.confidence_cap)}</span>` : "";
      return `
        <button type="button" class="pattern-row ${sel}" data-pattern-id="${esc(p.pattern_id)}" aria-pressed="${sel ? "true" : "false"}">
          <div class="pattern-row-top">
            <div class="pattern-name">P${esc(p.pattern_number ?? "")} · ${esc(p.name)}</div>
            ${patternPill(p.status, p.is_cascading)}
          </div>
          <div class="pattern-meta">
            <span>${detCount}/${totCount} deteriorating</span>
            ${p.capped_by ? `<span>· Capped by ${esc(p.capped_by)}</span>` : ""}
            ${cap}
          </div>
        </div>
      </button>`;
    }).join("");
  }

  function bindPatternClicks(listEl) {
    if (!listEl) return;
    listEl.querySelectorAll(".pattern-row").forEach((row) => {
      row.addEventListener("click", () => selectItem("pattern", row.dataset.patternId, true));
    });
  }

  function renderPatterns() {
    const listEl = document.getElementById("patterns-list");
    if (listEl) {
      listEl.innerHTML = patternRowsHtml(state.patternFilter);
      bindPatternClicks(listEl);
    }
    const briefList = document.getElementById("brief-patterns-list");
    if (briefList) {
      briefList.innerHTML = patternRowsHtml("active");
      bindPatternClicks(briefList);
    }
  }

  function scenariosHtml(includeHorizonFilter) {
    if (!state.forecast) {
      return `<div class="notice-box">Awaiting Step 3/4 forecast output (<code>forecaster/</code>). Supports both live LLM providers and <code>LLM_PROVIDER=none</code> deterministic fallback templates with capped confidence bands and confirming/falsifying predicates.</div>`;
    }
    let html = "";
    if (state.forecast.executive_summary?.text) {
      const rev = state.forecast.prior_forecast_review;
      const revHtml = rev
        ? `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px;">
             <span class="pill">Prior forecast signals: ${rev.met_count ?? 0} met · ${rev.not_met_count ?? 0} not met · ${rev.pending_count ?? 0} pending</span>
           </div>`
        : "";
      html += `<div class="exec-summary-box">${esc(state.forecast.executive_summary.text)}${revHtml}</div>`;
    }

    const scenarios = (state.forecast.scenarios || []).filter((s) =>
      !includeHorizonFilter || state.scenarioHorizon === "all" || s.horizon === state.scenarioHorizon
    );

    if (!scenarios.length) {
      html += `<div class="notice-box">No scenarios for the selected horizon.</div>`;
    } else {
      html += scenarios.map((sc) => {
        const horizonLabel = sc.horizon === "short_term_1_3m" ? "Short-term (1–3m)" : "Medium-term (3–12m)";
        const conf = sc.confidence || {};
        const confBand = conf.final_band || sc.confidence_band || "moderate";
        const capNote = conf.capped && conf.cap_reasons?.length
          ? `<div class="subtle-note" style="margin-bottom:6px;">Confidence capped (${esc(confBand)}): ${esc(conf.cap_reasons.join("; "))}</div>`
          : "";
        const confSigs = (sc.confirming_signals || []).map((g) => `<li>${esc(g.label)}</li>`).join("");
        const falsSigs = (sc.falsifying_signals || []).map((g) => `<li>${esc(g.label)}</li>`).join("");
        return `
          <div class="scenario-card">
            <div class="scenario-head">
              <div class="scenario-title">${esc(sc.title)}</div>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                <span class="pill">${esc(horizonLabel)}</span>
                <span class="pill pill-accent">Likelihood: ${esc(sc.likelihood_band || "moderate")}</span>
                <span class="pill ${confBand === "low" ? "pill-warn" : ""}">Confidence: ${esc(confBand)}</span>
              </div>
            </div>
            ${capNote}
            <p class="scenario-narrative">${esc(sc.narrative)}</p>
            <div class="signal-grid">
              <div class="signal-box"><h4>Confirming signals</h4><ul>${confSigs || "<li>None listed</li>"}</ul></div>
              <div class="signal-box"><h4>Falsifying signals</h4><ul>${falsSigs || "<li>None listed</li>"}</ul></div>
            </div>
          </div>`;
      }).join("");
    }

    const chains = state.forecast.causal_chains || [];
    if (chains.length) {
      html += `<div class="causal-chain"><strong>Cross-system causal chains:</strong>` + chains.map((ch) => {
        const steps = (ch.links || []).map((l) => `${l.from_indicator_id} → ${l.to_indicator_id} (${l.mechanism})`).join(" · ");
        return `<div style="margin-top:4px;color:var(--ink-secondary);">• <strong>${esc(ch.title)}:</strong> ${esc(steps)}</div>`;
      }).join("") + `</div>`;
    }
    return html;
  }

  function renderScenarios() {
    const body = document.getElementById("scenarios-body");
    const sub = document.getElementById("scenarios-sub");
    if (body) body.innerHTML = scenariosHtml(true);
    if (sub && state.forecast) {
      const modeLabel = state.forecast.generation_mode === "llm"
        ? `Generated by ${state.forecast.provider_meta?.provider || "LLM"}`
        : "Deterministic fallback template (LLM_PROVIDER=none)";
      sub.textContent = `${modeLabel} · Qualitative likelihood bands & deterministic confidence caps`;
    }
  }

  function renderWatchlist() {
    const tbody = document.getElementById("watchlist-tbody");
    const cards = document.getElementById("watchlist-cards");
    const foot = document.getElementById("table-foot-note");
    const sub = document.getElementById("watchlist-sub");
    if (!tbody || !foot || !sub) return;

    const { base, filtered: initialFiltered } = filteredWatchlist();
    sub.textContent = state.watchlistScope === "priority15"
      ? `Showing Priority 15 watchlist (${base.length} loaded) · Click any row or card to inspect`
      : `Showing all ${base.length} loaded indicators (schema ready for 125) · Click any row or card to inspect`;

    let filtered = initialFiltered;
    if (!filtered.length && base.length) {
      filtered = base;
      foot.classList.remove("hidden");
      foot.textContent = "No indicators matched that exact filter combination — showing the full list for this scope.";
    } else {
      foot.classList.add("hidden");
    }
    filtered = sortWatchlist(filtered);
    syncSortControls();

    tbody.innerHTML = filtered.map((i) => {
      const sel = state.selected.type === "indicator" && state.selected.id === i.indicator_id ? "selected" : "";
      const isAwaiting = i.data_status === "awaiting_llm_rubric";
      const valCell = isAwaiting
        ? `<div class="pill pill-warn">Awaiting rubric</div><div class="ind-sub">${i.raw_candidate_count} raw events</div>`
        : `<div class="num" style="font-weight:600;">${esc(fmtNum(i.current_value, i.unit))}</div><div class="ind-sub">${esc(i.observation_date || "—")}</div>`;
      const sparkStroke = i.direction === "deteriorating" ? "#991b1b" : "#1d4ed8";
      const sev = i.scores.severity?.value ?? null;
      const sys = i.scores.systemic_risk?.value ?? null;
      const urg = i.scores.urgency?.value ?? null;
      return `
        <tr class="${sel}" data-ind-id="${esc(i.indicator_id)}" tabindex="0" role="button" aria-label="Inspect ${esc(i.name)}" aria-pressed="${sel ? "true" : "false"}">
          <td class="num">${i.is_priority_15 ? `#${i.watchlist_number}` : "Sup"}</td>
          <td>
            <div class="ind-name">${esc(i.name)}</div>
            <div class="ind-sub">Tier ${i.tier} · ${esc(i.source_class.replace(/_/g, " "))}</div>
          </td>
          <td class="num">${valCell}</td>
          <td>${buildSparklineSvg(i.history_points, 82, 22, sparkStroke)}</td>
          <td class="num">
            <div>${esc(fmtPct(i.delta_1y_pct))}</div>
            <div class="ind-sub">5Y: ${esc(fmtPct(i.delta_5y_pct))}</div>
          </td>
          <td><div style="display:flex;flex-wrap:wrap;gap:4px;">${indicatorBadges(i)}</div></td>
          <td class="mc-cell">
            <div>${mcPill(i.measurement_confidence)}</div>
            ${i.measurement_confidence?.reason ? `<div class="ind-sub mc-reason" title="${esc(i.measurement_confidence.reason)}">${esc(i.measurement_confidence.reason)}</div>` : ""}
          </td>
          <td><div class="mini-bars">${miniBar("Sev", sev)}${miniBar("Sys", sys)}${miniBar("Urg", urg)}</div></td>
        </tr>`;
    }).join("");

    if (cards) {
      cards.innerHTML = filtered.map((i) => {
        const sel = state.selected.type === "indicator" && state.selected.id === i.indicator_id ? "selected" : "";
        const isAwaiting = i.data_status === "awaiting_llm_rubric";
        const sparkStroke = i.direction === "deteriorating" ? "#991b1b" : "#1d4ed8";
        const sev = i.scores.severity?.value ?? null;
        const sys = i.scores.systemic_risk?.value ?? null;
        const urg = i.scores.urgency?.value ?? null;
        const idLabel = i.is_priority_15 ? `#${i.watchlist_number}` : i.indicator_id;
        return `
          <button type="button" class="watch-card ${sel}" data-ind-id="${esc(i.indicator_id)}" aria-pressed="${sel ? "true" : "false"}" aria-label="Inspect ${esc(i.name)}">
            <div class="watch-card-top">
              <div>
                <div class="watch-card-id">${esc(idLabel)} · ${esc(i.indicator_id)}</div>
                <div class="ind-name">${esc(i.name)}</div>
                <div class="ind-sub">Tier ${i.tier} · ${esc(i.source_class.replace(/_/g, " "))}</div>
              </div>
              <div>${buildSparklineSvg(i.history_points, 92, 28, sparkStroke)}</div>
            </div>
            <div class="watch-card-metrics">
              <div>
                ${isAwaiting
                  ? `<div class="pill pill-warn">Awaiting rubric</div><div class="ind-sub">${i.raw_candidate_count} raw events</div>`
                  : `<div class="num" style="font-weight:650;">${esc(fmtNum(i.current_value, i.unit))}</div><div class="ind-sub">${esc(i.observation_date || "—")}</div>`}
                <div class="ind-sub">1Y ${esc(fmtPct(i.delta_1y_pct))} · 5Y ${esc(fmtPct(i.delta_5y_pct))}</div>
              </div>
              <div class="mini-bars">${miniBar("Sev", sev)}${miniBar("Sys", sys)}${miniBar("Urg", urg)}</div>
            </div>
            <div class="watch-card-pills">
              ${indicatorBadges(i)}
              ${mcPill(i.measurement_confidence)}
            </div>
            ${i.measurement_confidence?.reason ? `<div class="ind-sub mc-reason">${esc(i.measurement_confidence.reason)}</div>` : ""}
          </button>`;
      }).join("");
    }

    const bind = (el) => {
      el.querySelectorAll("[data-ind-id]").forEach((node) => {
        node.addEventListener("click", () => selectItem("indicator", node.dataset.indId, true));
        if (node.tagName === "TR") {
          node.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              selectItem("indicator", node.dataset.indId, true);
            }
          });
        }
      });
    };
    bind(tbody);
    if (cards) bind(cards);
  }

  function inspectorHtml() {
    if (state.selected.type === "pattern") {
      const p = state.patterns.find((x) => x.pattern_id === state.selected.id);
      if (!p) return `<div class="notice-box">Select an indicator or pattern to inspect details.</div>`;
      const comps = (p.components || []).map((c) => `
        <div class="subseries-item">
          <div style="display:flex;justify-content:space-between;gap:6px;">
            <strong>${esc(c.label || c.series_id || c.subseries_id)}</strong>
            <span class="pill ${c.deteriorating ? "pill-danger" : "pill-ok"}">${c.deteriorating ? "Deteriorating" : "Not deteriorating"}</span>
          </div>
          <div class="ind-sub" style="margin-top:4px;">
            Value: ${esc(fmtNum(c.current_value ?? c.value))} · Date: ${esc(c.observation_date || c.date || "—")} · ${esc(relLabel(c.reliability))}
            ${c.is_stale ? " · STALE" : ""} ${c.reporting_status && c.reporting_status !== "not_applicable" ? `· ${esc(c.reporting_status)}` : ""}
          </div>
        </div>`).join("");

      return `
        <div class="eyebrow">WARNING PATTERN INSPECTOR</div>
        <h3 class="inspector-title">Pattern ${esc(p.pattern_number ?? "")}: ${esc(p.name)}</h3>
        <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;">
          ${patternPill(p.status, p.is_cascading)}
          ${p.confidence_cap ? `<span class="pill">Confidence cap: ${esc(p.confidence_cap)}</span>` : ""}
        </div>
        ${p.weakest_evidence ? `<div class="inspector-section"><h4>Weakest evidence</h4><div style="font-size:12.5px;color:var(--ink-secondary);">${esc(p.weakest_evidence)}</div></div>` : ""}
        <div class="inspector-section"><h4>Distinct components</h4>${comps || '<div class="notice-box">No components listed.</div>'}</div>`;
    }

    const ind = state.indicators.find((x) => x.indicator_id === state.selected.id) || state.indicators[0];
    if (!ind) return `<div class="notice-box">Select an indicator or pattern to inspect details.</div>`;

    const relatedExcerpts = ind.evidence_items.length
      ? ind.evidence_items.map((e) => ({ date: e.date, source: e.source, title: e.category || e.source, url: e.url, text: e.quote }))
      : state.excerpts.filter((e) => (e.related || []).includes(ind.indicator_id)).slice(0, 6);

    const scoreBreakdownHtml = ["severity", "systemic_risk", "urgency"].map((k) => {
      const sc = ind.scores[k];
      const lbl = k === "severity" ? "Severity" : k === "systemic_risk" ? "Systemic Risk" : "Urgency";
      if (!sc) return `<div class="kv-box"><div class="kv-label">${lbl}</div><div class="kv-val">—</div></div>`;
      const inputsStr = Object.entries(sc.inputs || {}).map(([ik, iv]) => `${ik}: ${iv}`).join(" · ");
      return `<div class="kv-box" style="grid-column:1/-1;">
        <div style="display:flex;justify-content:space-between;"><span class="kv-label">${lbl}</span><strong class="num">${Number(sc.value).toFixed(1)} / 100</strong></div>
        ${inputsStr ? `<div class="ind-sub" style="margin-top:3px;">${esc(inputsStr)}</div>` : ""}
      </div>`;
    }).join("");

    const subSeriesHtml = ind.sub_series.map((s) => `
      <div class="subseries-item">
        <div style="display:flex;justify-content:space-between;gap:6px;">
          <strong>${esc(s.label)}</strong>
          <span class="num" style="font-weight:650;">${esc(fmtNum(s.current_value, s.unit))}</span>
        </div>
        <div class="ind-sub" style="margin-top:3px;">
          <code>${esc(s.series_id)}</code> · ${esc(s.observation_date || "—")} · 1Y: ${esc(fmtPct(s.delta_1y_pct))} · 5Y: ${esc(fmtPct(s.delta_5y_pct))}
          ${s.coverage_pct !== null ? `· Coverage: ${s.coverage_pct}%` : ""}
        </div>
        ${s.source_url ? `<div class="ind-sub" style="margin-top:3px;"><a href="${esc(s.source_url)}" target="_blank" rel="noopener">${esc(s.source_name || "Source link")} ↗</a></div>` : ""}
      </div>`).join("");

    const evidenceHtml = relatedExcerpts.length
      ? relatedExcerpts.map((e) => `
          <div class="evidence-item">
            <div style="font-weight:600;">${esc(e.title || e.source)}</div>
            <div class="ind-sub">${esc(e.date)} · ${esc(e.source)}</div>
            ${e.text ? `<div style="margin-top:4px;color:var(--ink-secondary);">${esc(e.text)}</div>` : ""}
            ${e.url ? `<div style="margin-top:4px;"><a href="${esc(e.url)}" target="_blank" rel="noopener">Open source ↗</a></div>` : ""}
          </div>`).join("")
      : `<div class="subtle-note">No linked event excerpts for this indicator.</div>`;

    return `
      <div class="eyebrow">INDICATOR INSPECTOR · TIER ${ind.tier}</div>
      <h3 class="inspector-title">${ind.is_priority_15 ? `#${ind.watchlist_number} ` : ""}${esc(ind.name)}</h3>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;">
        ${dirPill(ind.direction, ind.accelerating)}
        <span class="pill ${relPillClass(ind.reliability)}">${esc(relLabel(ind.reliability))}</span>
        ${ind.measurement_confidence ? `<span class="pill ${mcPillClass(ind.measurement_confidence.level)}" title="${esc(ind.measurement_confidence.reason || "")}">Measure conf: ${esc(mcLevelLabel(ind.measurement_confidence.level))}${ind.measurement_confidence.score !== undefined ? ` (${ind.measurement_confidence.score})` : ""}</span>` : ""}
        ${ind.is_stale ? `<span class="pill pill-warn">Stale${ind.staleness_reason ? ` · ${esc(ind.staleness_reason)}` : ""}</span>` : ""}
        ${ind.reporting_status && ind.reporting_status !== "not_applicable" ? `<span class="pill">${esc(ind.reporting_status)}</span>` : ""}
      </div>

      <div class="inspector-section">
        <h4>Primary trend</h4>
        ${buildSparklineSvg(ind.history_points, 300, 68, ind.direction === "deteriorating" ? "#991b1b" : "#1d4ed8")}
        <div class="kv-grid" style="margin-top:8px;">
          <div class="kv-box"><div class="kv-label">Current (${esc(ind.observation_date || "—")})</div><div class="kv-val">${ind.data_status === "awaiting_llm_rubric" ? "Awaiting rubric" : esc(fmtNum(ind.current_value, ind.unit))}</div></div>
          <div class="kv-box"><div class="kv-label">1Y / 5Y change</div><div class="kv-val">${esc(fmtPct(ind.delta_1y_pct))} / ${esc(fmtPct(ind.delta_5y_pct))}</div></div>
        </div>
      </div>

      <div class="inspector-section">
        <h4>Three Separate 0–100 Scores</h4>
        <div class="kv-grid">${scoreBreakdownHtml}</div>
      </div>

      ${ind.measurement_confidence ? `
      <div class="inspector-section">
        <h4>Measurement Confidence</h4>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          ${mcPill(ind.measurement_confidence, true)}
          <span class="ind-sub" style="margin-top:0;">${esc(ind.measurement_confidence.reason || "")}</span>
        </div>
        ${formatMcFactors(ind.measurement_confidence.factors)}
      </div>` : ""}

      <div class="inspector-section">
        <h4>Raw Sub-Series (${ind.sub_series.length})</h4>
        ${subSeriesHtml || `<div class="subtle-note">Event-scored indicator (${ind.raw_candidate_count} candidate events ingested).</div>`}
      </div>

      <div class="inspector-section">
        <h4>Linked Evidence &amp; Excerpts (${relatedExcerpts.length})</h4>
        ${evidenceHtml}
      </div>`;
  }

  function setDrawerOpen(open) {
    const sheet = document.getElementById("inspector-sheet");
    const backdrop = document.getElementById("inspector-backdrop");
    const wasOpen = state.inspectorOpen;
    state.inspectorOpen = Boolean(open) && usesDrawer();
    if (!sheet || !backdrop) return;
    if (state.inspectorOpen) {
      if (!wasOpen && !state.drawerReturnFocus) state.drawerReturnFocus = document.activeElement;
      sheet.hidden = false; backdrop.hidden = false;
      sheet.classList.remove("hidden"); backdrop.classList.remove("hidden");
      document.body.classList.add("drawer-open");
      requestAnimationFrame(() => { sheet.classList.add("open"); document.getElementById("inspector-close")?.focus(); });
    } else {
      sheet.classList.remove("open"); sheet.classList.add("hidden");
      backdrop.classList.add("hidden"); sheet.hidden = true; backdrop.hidden = true;
      document.body.classList.remove("drawer-open");
      if (wasOpen) {
        const target = state.drawerReturnFocus?.isConnected
          ? state.drawerReturnFocus
          : [...document.querySelectorAll("#watchlist-tbody [data-ind-id], #watchlist-cards [data-ind-id], #brief-priority-list [data-ind-id]")].find((el) => el.dataset.indId === state.selected.id);
        target?.focus?.();
      }
      state.drawerReturnFocus = null;
    }
  }
  function renderInspector(openDrawer = false) {
    const html = inspectorHtml();
    const desktop = document.getElementById("inspector-content");
    const sheetBody = document.getElementById("inspector-sheet-content");
    if (desktop) desktop.innerHTML = html;
    if (sheetBody) sheetBody.innerHTML = html;
    if (openDrawer && usesDrawer()) setDrawerOpen(true);
    else if (!usesDrawer()) setDrawerOpen(false);
  }

  function renderBrief() {
    const exec = document.getElementById("brief-exec-summary");
    if (exec) {
      if (state.forecast?.executive_summary?.text) {
        exec.innerHTML = `<div class="exec-summary-box">${esc(state.forecast.executive_summary.text)}</div>`;
      } else {
        exec.innerHTML = `<div class="notice-box">Executive summary is not available in the current forecast bundle.</div>`;
      }
    }
    const briefBody = document.getElementById("brief-scenarios-body");
    const briefSub = document.getElementById("brief-scenarios-sub");
    if (briefBody) briefBody.innerHTML = scenariosHtml(false);
    if (briefSub && state.forecast) {
      briefSub.textContent = state.forecast.generation_mode === "llm"
        ? `Generated by ${state.forecast.provider_meta?.provider || "LLM"}`
        : "Deterministic template (no LLM) · Qualitative likelihood bands";
    }
    const list = document.getElementById("brief-priority-list");
    if (list) {
      const rows = state.indicators.filter((i) => i.is_priority_15);
      list.innerHTML = rows.map((i) => {
        const sel = state.selected.type === "indicator" && state.selected.id === i.indicator_id ? "selected" : "";
        const val = i.data_status === "awaiting_llm_rubric" ? "Awaiting rubric" : fmtNum(i.current_value, i.unit);
        return `<button type="button" class="brief-priority-row ${sel}" data-ind-id="${esc(i.indicator_id)}">
          <div class="watch-card-id">#${esc(i.watchlist_number)}</div>
          <div>
            <div class="ind-name">${esc(i.name)}</div>
            <div class="ind-sub">${esc(i.direction || "unknown")} · ${esc(i.observation_date || "—")}</div>
          </div>
          <div class="num" style="font-weight:650;">${esc(val)}</div>
        </button>`;
      }).join("");
      list.querySelectorAll("[data-ind-id]").forEach((btn) => {
        btn.addEventListener("click", () => selectItem("indicator", btn.dataset.indId, true));
      });
    }
  }

  function applyLayout(layout) {
    state.layout = layout === "brief" ? "brief" : "monitor";
    document.body.classList.toggle("layout-brief", state.layout === "brief");
    document.body.classList.toggle("layout-monitor", state.layout === "monitor");
    const monitor = document.getElementById("layout-monitor");
    const brief = document.getElementById("layout-brief");
    if (monitor) monitor.classList.toggle("hidden", state.layout !== "monitor");
    if (brief) brief.classList.toggle("hidden", state.layout !== "brief");
    document.querySelectorAll("#layout-toggle .seg-btn").forEach((btn) => {
      const active = btn.dataset.layout === state.layout;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    const note = document.getElementById("layout-note");
    if (note) {
      note.textContent = state.layout === "brief"
        ? "Calm single-column executive brief with the same live scores, patterns, and scenarios."
        : "Compact analyst console with comparison chart, watchlist, and inspector.";
    }
    if (!usesDrawer()) setDrawerOpen(false);
    if (state.snapshot) {
      renderScores();
      renderBrief();
    }
  }

  function setTimelineIndex(next, schedule = false) {
    const rows = visibleCheckpoints();
    if (!rows.length) {
      state.timelineIndex = null;
    } else if (next === null) {
      state.timelineIndex = null;
    } else {
      state.timelineIndex = Math.max(0, Math.min(rows.length - 1, next));
    }
    if (!schedule) {
      if (timelineRenderFrame !== null) cancelAnimationFrame(timelineRenderFrame);
      timelineRenderFrame = null;
      renderTimeline();
      return;
    }
    if (timelineRenderFrame !== null) cancelAnimationFrame(timelineRenderFrame);
    timelineRenderFrame = requestAnimationFrame(() => {
      timelineRenderFrame = null;
      renderTimeline();
    });
  }

  function wireControls() {
    document.querySelectorAll("#pattern-filter-seg .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#pattern-filter-seg .seg-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.patternFilter = btn.dataset.filter;
        renderPatterns();
      });
    });

    document.querySelectorAll("#scenario-horizon-seg .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#scenario-horizon-seg .seg-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.scenarioHorizon = btn.dataset.horizon;
        renderScenarios();
      });
    });

    document.querySelectorAll("#watchlist-scope-seg .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#watchlist-scope-seg .seg-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.watchlistScope = btn.dataset.scope;
        renderWatchlist();
      });
    });

    document.querySelectorAll("#layout-toggle .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyLayout(btn.dataset.layout));
    });

    document.querySelectorAll("#timeline-range-seg .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#timeline-range-seg .seg-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.timelineRange = btn.dataset.range;
        if (state.timelineIndex !== null) {
          const rows = visibleCheckpoints();
          state.timelineIndex = Math.max(0, rows.length - 1);
        }
        renderTimeline();
      });
    });

    const slider = document.getElementById("timeline-slider");
    if (slider) {
      slider.addEventListener("input", () => setTimelineIndex(Number(slider.value), true));
    }
    document.getElementById("timeline-prev")?.addEventListener("click", () => {
      const rows = visibleCheckpoints();
      const current = state.timelineIndex === null ? rows.length - 1 : state.timelineIndex;
      setTimelineIndex(current - 1);
    });
    document.getElementById("timeline-next")?.addEventListener("click", () => {
      const rows = visibleCheckpoints();
      const current = state.timelineIndex === null ? rows.length - 1 : state.timelineIndex;
      setTimelineIndex(current + 1);
    });
    document.getElementById("timeline-live")?.addEventListener("click", () => setTimelineIndex(null));

    document.getElementById("filter-search")?.addEventListener("input", (e) => { state.search = e.target.value; renderWatchlist(); });
    document.getElementById("filter-tier")?.addEventListener("change", (e) => { state.tier = e.target.value; renderWatchlist(); });
    document.getElementById("filter-direction")?.addEventListener("change", (e) => { state.direction = e.target.value; renderWatchlist(); });
    document.getElementById("filter-quality")?.addEventListener("change", (e) => { state.quality = e.target.value; renderWatchlist(); });
    document.getElementById("filter-sort")?.addEventListener("change", (e) => {
      const key = e.target.value;
      setWatchlistSort(key, defaultSortDir(key));
    });
    document.getElementById("filter-sort-dir")?.addEventListener("click", () => {
      setWatchlistSort(state.sortKey, state.sortDir === "asc" ? "desc" : "asc");
    });
    document.querySelectorAll(".watchlist-table th.sortable .th-sort-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        applyHeaderSort(btn.dataset.sort);
      });
    });

    document.getElementById("inspector-close")?.addEventListener("click", () => setDrawerOpen(false));
    document.getElementById("inspector-backdrop")?.addEventListener("click", () => setDrawerOpen(false));
    document.addEventListener("keydown", (e) => {
      if (!state.inspectorOpen || !usesDrawer()) return;
      if (e.key === "Escape") { e.preventDefault(); setDrawerOpen(false); return; }
      if (e.key !== "Tab") return;
      const sheet = document.getElementById("inspector-sheet");
      const focusable = [...sheet.querySelectorAll("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])")].filter((el) => !el.hidden && el.getAttribute("aria-hidden") !== "true");
      if (!focusable.length) { e.preventDefault(); sheet.focus(); return; }
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || !sheet.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !sheet.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener("resize", () => {
      if (!usesDrawer()) setDrawerOpen(false);
    });
  }

  async function loadJson(globalValue, url) {
    if (globalValue) return globalValue;
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch (err) {
      console.error(`Failed to fetch ${url}`, err);
    }
    return null;
  }

  async function init() {
    wireControls();

    const data = await loadJson(window.__DASHBOARD_DATA__ || null, "./data/latest.json");
    const timelineRaw = await loadJson(
      window.FORECAST_TIMELINE || window.__TIMELINE_DATA__ || null,
      "./data/timeline.json"
    );

    if (!data) {
      document.getElementById("inspector-content").innerHTML = `<div class="notice-box">No dashboard data found yet. Run <code>python3 dashboard/build_data.py</code> to bundle <code>data/latest.json</code> and <code>data/latest.js</code>.</div>`;
      return;
    }

    const norm = normalizeData(data);
    const timeline = normalizeTimeline(timelineRaw);
    state.raw = data;
    state.snapshot = norm.snapshot;
    state.forecast = norm.forecast;
    state.indicators = norm.indicators;
    state.patterns = norm.patterns;
    state.excerpts = norm.excerpts;
    state.timeline = timeline;
    state.timelineCheckpoints = timeline.checkpoints;
    state.timelineAnnotations = timeline.annotations;
    if (state.indicators.length) {
      state.selected = { type: "indicator", id: state.indicators[0].indicator_id };
    }

    applyLayout("monitor");
    renderHeader();
    renderWhatChanged();
    renderTimeline();
    renderScores();
    renderComparisonChart();
    renderPatterns();
    renderScenarios();
    renderWatchlist();
    renderBrief();
    renderInspector(false);
    if (typeof window.renderMethodology === "function") {
      window.renderMethodology(data);
    }
    if (typeof window.wireViewNav === "function") {
      window.wireViewNav();
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
