// ============================================================
// AI-Driven Crime Analytics & Visualization Platform — Prototype
// Karnataka State Police Datathon 2026
// ============================================================

const COLOR = {
  maroon: "#8c1d2b", maroonBright: "#b3293a",
  gold: "#d4a017", goldSoft: "#e8c463",
  red: "#d6465a", amber: "#e0a83e", green: "#3fa66c",
  navyPanel: "#101f30", navyBorder: "#223954", textMuted: "#93a5bc", textPrimary: "#eef1f5"
};

const state = { view: "overview", selectedDistrict: null, networkMode: "graph", sortKey: "riskScore", sortDir: "desc" };

document.addEventListener("DOMContentLoaded", () => {
  bindAccessGate();
  renderNav();
  bindDistrictSelect();
  bindHamburger();
  bindExport();
  renderTicker();
  switchView("overview");
  tickClock();
  setInterval(tickClock, 1000);
  startToastLoop();
});

// ---------------- Access Gate ----------------
function bindAccessGate() {
  const gate = document.getElementById("access-gate");
  const submit = document.getElementById("gate-submit");
  const idInput = document.getElementById("gate-id");
  const logout = document.getElementById("logout-btn");

  submit.addEventListener("click", () => {
    const id = idInput.value.trim() || "KSP-DEMO-01";
    document.getElementById("officer-tag").textContent = id.toUpperCase();
    gate.classList.add("hidden");
  });
  [idInput, document.getElementById("gate-pass")].forEach(inp => {
    inp.addEventListener("keydown", e => { if (e.key === "Enter") submit.click(); });
  });
  logout.addEventListener("click", () => gate.classList.remove("hidden"));
}

// ---------------- Hamburger / responsive sidebar ----------------
function bindHamburger() {
  const btn = document.getElementById("hamburger-btn");
  const sidebar = document.getElementById("sidebar");
  const scrim = document.getElementById("sidebar-scrim");
  function close() { sidebar.classList.remove("open"); scrim.classList.remove("show"); }
  btn.addEventListener("click", () => { sidebar.classList.toggle("open"); scrim.classList.toggle("show"); });
  scrim.addEventListener("click", close);
  document.querySelectorAll(".nav-item").forEach(el => el.addEventListener("click", close));
}

// ---------------- Export / Print ----------------
function bindExport() {
  document.getElementById("export-btn").addEventListener("click", () => window.print());
}

// ---------------- Ticker ----------------
function renderTicker() {
  const track = document.getElementById("ticker-track");
  const itemsHtml = TICKER_FEED.map(t => `
    <div class="ticker-item"><span class="dot"></span>${t.text} <span class="t-ago">· ${t.minsAgo}m ago</span></div>
  `).join("");
  // duplicate content for seamless marquee loop
  track.innerHTML = itemsHtml + itemsHtml;
}

// ---------------- Toast notifications ----------------
let bellCount = 0;
function startToastLoop() {
  const pool = ALERTS.filter(a => a.severity === "critical");
  let i = 0;
  function fire() {
    if (!pool.length) return;
    const a = pool[i % pool.length]; i++;
    showToast(`${a.crimeType} spike detected — ${a.district}`, `z=${a.zScore} · ${a.month}`);
    bellCount++;
    document.getElementById("bell-count").textContent = bellCount;
  }
  setTimeout(fire, 3500);
  setInterval(fire, 14000);
}
function showToast(headline, sub) {
  const stack = document.getElementById("toast-stack");
  const el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = `
    <div class="t-head">&#9888; ANOMALY ALERT</div>
    <div class="t-body">${headline}</div>
    <div class="t-time">${sub}</div>
  `;
  stack.appendChild(el);
  setTimeout(() => { el.style.transition = "opacity 0.4s"; el.style.opacity = "0"; setTimeout(() => el.remove(), 400); }, 6000);
}

// ---------------- Navigation ----------------
function renderNav() {
  document.querySelectorAll(".nav-item").forEach(el => el.addEventListener("click", () => switchView(el.dataset.view)));
}

function switchView(view) {
  state.view = view;
  document.querySelectorAll(".nav-item").forEach(el => el.classList.toggle("active", el.dataset.view === view));
  document.querySelectorAll(".view").forEach(el => el.classList.toggle("active", el.id === `view-${view}`));

  const titles = {
    overview: ["Command Overview", "Statewide crime intelligence summary — synthetic demo data"],
    hotspots: ["Crime Hotspot Detection", "Geospatial density mapping across districts"],
    network: ["Network Analysis & Offender Registry", "Association mapping, repeat-offender clusters & searchable case registry"],
    risk: ["Predictive Risk Scoring", "AI-weighted district & individual risk indices"],
    trends: ["Trend Alerts & Anomaly Detection", "Statistical deviation monitoring (z-score threshold)"]
  };
  document.getElementById("view-title").textContent = titles[view][0];
  document.getElementById("view-sub").textContent = titles[view][1];

  if (view === "overview" && !window.__overviewRendered) { renderOverview(); window.__overviewRendered = true; }
  if (view === "hotspots" && !window.__mapRendered) { renderMap(); window.__mapRendered = true; }
  if (view === "network" && !window.__networkRendered) { renderNetwork(); window.__networkRendered = true; }
  if (view === "risk" && !window.__riskRendered) { renderRisk(); window.__riskRendered = true; }
  if (view === "trends" && !window.__trendsRendered) { renderTrends(); window.__trendsRendered = true; }
}

function bindDistrictSelect() {
  const sel = document.getElementById("district-select");
  DISTRICTS.forEach(d => {
    const opt = document.createElement("option");
    opt.value = d.id; opt.textContent = d.name;
    sel.appendChild(opt);
  });
  sel.addEventListener("change", () => {
    state.selectedDistrict = sel.value || null;
    if (state.view === "risk") renderRisk();
    if (state.view === "trends") renderTrends();
  });
}

function tickClock() {
  const el = document.getElementById("sync-time");
  if (el) el.textContent = new Date().toLocaleTimeString("en-IN", { hour12: false });
}

// ---------------- Animated counters ----------------
function animateValue(el, end, { duration = 900, prefix = "", suffix = "" } = {}) {
  const start = 0;
  const startTime = performance.now();
  function step(now) {
    const p = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = Math.round(start + (end - start) * eased);
    el.textContent = prefix + val.toLocaleString("en-IN") + suffix;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ---------------- Overview ----------------
function renderOverview() {
  const totalCrimes = DISTRICTS.reduce((s, d) => s + d.totalYTD, 0);
  const avgRisk = Math.round(DISTRICTS.reduce((s, d) => s + d.riskScore, 0) / DISTRICTS.length);
  const highRiskDistricts = DISTRICTS.filter(d => d.riskScore >= 65).length;
  const criticalAlerts = ALERTS.filter(a => a.severity === "critical").length;

  document.getElementById("view-overview").innerHTML = `
    <div class="grid grid-4" style="margin-bottom:14px;">
      <div class="card stat-card">
        <div class="stat-icon" style="background:rgba(140,29,43,0.18);"><svg viewBox="0 0 24 24" fill="none" stroke="#d6465a" stroke-width="2"><path d="M4 19V5a1 1 0 011-1h10l5 5v10a1 1 0 01-1 1H5a1 1 0 01-1-1z"/><path d="M14 4v5h5"/></svg></div>
        <div class="stat-value" id="kpi-total">0</div><div class="stat-label">Total Reported Incidents (YTD)</div><div class="stat-delta up">▲ +4.2% vs last period</div>
      </div>
      <div class="card stat-card">
        <div class="stat-icon" style="background:rgba(212,160,23,0.16);"><svg viewBox="0 0 24 24" fill="none" stroke="#d4a017" stroke-width="2"><path d="M12 22a10 10 0 100-20 10 10 0 000 20z"/><path d="M12 12l4-4"/></svg></div>
        <div class="stat-value" id="kpi-risk">0</div><div class="stat-label">Statewide Avg. Risk Index</div><div class="stat-delta ${avgRisk>55?'up':'down'}">${avgRisk>55?'▲ Elevated':'▼ Stable'}</div>
      </div>
      <div class="card stat-card">
        <div class="stat-icon" style="background:rgba(224,168,62,0.16);"><svg viewBox="0 0 24 24" fill="none" stroke="#e0a83e" stroke-width="2"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.86L1.82 18a1 1 0 00.87 1.5h18.62a1 1 0 00.87-1.5L13.7 3.86a1 1 0 00-1.74 0z"/></svg></div>
        <div class="stat-value" id="kpi-highrisk">0</div><div class="stat-label">High-Risk Districts</div><div class="stat-delta up">▲ Flagged for patrol reallocation</div>
      </div>
      <div class="card stat-card">
        <div class="stat-icon" style="background:rgba(63,166,108,0.16);"><svg viewBox="0 0 24 24" fill="none" stroke="#3fa66c" stroke-width="2"><path d="M12 3a5 5 0 00-5 5v3.4c0 .8-.3 1.6-.9 2.2L5 15h14l-1.1-1.4c-.6-.6-.9-1.4-.9-2.2V8a5 5 0 00-5-5z"/><path d="M9.5 18a2.5 2.5 0 005 0"/></svg></div>
        <div class="stat-value" id="kpi-alerts">0</div><div class="stat-label">Active Anomaly Alerts</div><div class="stat-delta up">▲ Requires review</div>
      </div>
    </div>
    <div class="grid grid-2">
      <div class="card">
        <div class="card-title">District-wise Incident Volume (YTD) <span class="tag">DRILLDOWN</span></div>
        <canvas id="chart-district-bar" height="230"></canvas>
        <div class="panel-note">Bar color reflects district risk tier — maroon = high, amber = moderate, green = low.</div>
      </div>
      <div class="card">
        <div class="card-title">Crime Category Mix <span class="tag">STATEWIDE</span></div>
        <canvas id="chart-category-pie" height="230"></canvas>
      </div>
    </div>
  `;

  animateValue(document.getElementById("kpi-total"), totalCrimes);
  animateValue(document.getElementById("kpi-risk"), avgRisk, { suffix: " / 100" });
  animateValue(document.getElementById("kpi-highrisk"), highRiskDistricts, { suffix: ` of ${DISTRICTS.length}` });
  animateValue(document.getElementById("kpi-alerts"), criticalAlerts);

  new Chart(document.getElementById("chart-district-bar"), {
    type: "bar",
    data: {
      labels: DISTRICTS.map(d => d.name),
      datasets: [{
        data: DISTRICTS.map(d => d.totalYTD),
        backgroundColor: DISTRICTS.map(d => d.riskScore >= 65 ? COLOR.maroon : d.riskScore >= 45 ? COLOR.amber : COLOR.green),
        borderRadius: 4
      }]
    },
    options: chartBaseOptions()
  });

  const catTotals = CRIME_TYPES.map(type => DISTRICTS.reduce((s, d) => s + d.series[type].reduce((a,b)=>a+b,0), 0));
  new Chart(document.getElementById("chart-category-pie"), {
    type: "doughnut",
    data: {
      labels: CRIME_TYPES,
      datasets: [{ data: catTotals, backgroundColor: [COLOR.gold, COLOR.navyBorder, COLOR.maroon, COLOR.green, COLOR.textMuted, COLOR.amber], borderColor: COLOR.navyPanel, borderWidth: 2 }]
    },
    options: { plugins: { legend: { position: "bottom", labels: { color: COLOR.textMuted, font: { size: 10.5 } } } } }
  });
}

function chartBaseOptions() {
  return {
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: COLOR.textMuted, font: { size: 9.5 }, maxRotation: 60, minRotation: 40 }, grid: { color: COLOR.navyBorder } },
      y: { ticks: { color: COLOR.textMuted, font: { size: 10 } }, grid: { color: COLOR.navyBorder } }
    }
  };
}

// ---------------- Hotspot Map ----------------
function renderMap() {
  document.getElementById("view-hotspots").innerHTML = `
    <div class="grid grid-2" style="grid-template-columns: 2fr 1fr;">
      <div class="card">
        <div class="card-title">Statewide Hotspot Density <span class="tag">LIVE (DEMO)</span></div>
        <div id="map"></div>
        <div class="legend-row">
          <span class="legend-dot" style="background:#3fa66c"></span> Low
          <span class="legend-dot" style="background:#e0a83e"></span> Moderate
          <span class="legend-dot" style="background:#8c1d2b"></span> Severe
        </div>
      </div>
      <div class="card">
        <div class="card-title">Top Hotspot Districts</div>
        <div id="hotspot-list"></div>
        <div class="panel-note">Marker radius and color scale with normalized incident density per 100k population.</div>
      </div>
    </div>
  `;

  const map = L.map("map", { zoomControl: true, attributionControl: false }).setView([15.3, 76.0], 6.4);
  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", { subdomains: "abcd", maxZoom: 12 }).addTo(map);

  const sorted = [...DISTRICTS].sort((a,b) => b.totalYTD - a.totalYTD);
  const maxVal = sorted[0].totalYTD;

  DISTRICTS.forEach(d => {
    const intensity = d.totalYTD / maxVal;
    const color = intensity > 0.75 ? COLOR.maroon : intensity > 0.45 ? COLOR.amber : COLOR.green;
    const radius = 10 + intensity * 26;
    L.circle([d.lat, d.lng], { radius: radius * 900, color, fillColor: color, fillOpacity: 0.12, weight: 1, opacity: 0.5 }).addTo(map);
    const marker = L.circleMarker([d.lat, d.lng], { radius: 8 + intensity * 12, color, fillColor: color, fillOpacity: 0.85, weight: 1.5 }).addTo(map);
    marker.bindTooltip(`<strong>${d.name}</strong><br/>Incidents (YTD): ${d.totalYTD}<br/>Risk Index: ${d.riskScore}/100`, { direction: "top", opacity: 0.95 });
  });

  document.getElementById("hotspot-list").innerHTML = sorted.slice(0, 6).map((d, i) => `
    <div class="risk-row">
      <div class="risk-name">#${i+1} ${d.name}</div>
      <div class="risk-bar-track"><div class="risk-bar-fill" style="width:${(d.totalYTD/maxVal*100).toFixed(0)}%; background:${riskColor(d.riskScore)}"></div></div>
      <div class="risk-num">${d.totalYTD}</div>
    </div>
  `).join("");
}

function riskColor(score) { return score >= 65 ? COLOR.maroon : score >= 45 ? COLOR.amber : COLOR.green; }

// ---------------- Network Analysis + Offender Registry ----------------
function renderNetwork() {
  document.getElementById("view-network").innerHTML = `
    <div class="card" style="margin-bottom:14px;">
      <div class="card-title">
        <span>Offender Intelligence <span class="tag">LINK ANALYSIS</span></span>
        <div class="seg-toggle">
          <button class="seg-btn active" data-mode="graph">Graph View</button>
          <button class="seg-btn" data-mode="table">Registry Table</button>
        </div>
      </div>
      <div id="network-graph-wrap">
        <svg id="network-graph"></svg>
        <div class="panel-note">Node size = risk score · edge thickness = shared incidents. Drag nodes to explore clusters.</div>
      </div>
      <div id="network-table-wrap" style="display:none;">
        <div class="table-toolbar">
          <input type="text" class="search-input" id="registry-search" placeholder="Search by name, district, case ID, or status..." />
        </div>
        <div style="max-height:440px; overflow-y:auto;">
          <table class="registry" id="registry-table">
            <thead><tr>
              <th data-key="label" data-label="Name">Name</th>
              <th data-key="district" data-label="District">District</th>
              <th data-key="caseId" data-label="Case ID">Case ID</th>
              <th data-key="type" data-label="Type">Type</th>
              <th data-key="status" data-label="Status">Status</th>
              <th data-key="riskScore" data-label="Risk">Risk</th>
            </tr></thead>
            <tbody id="registry-tbody"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  document.querySelectorAll(".seg-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".seg-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.networkMode = btn.dataset.mode;
      document.getElementById("network-graph-wrap").style.display = state.networkMode === "graph" ? "block" : "none";
      document.getElementById("network-table-wrap").style.display = state.networkMode === "table" ? "block" : "none";
    });
  });

  drawNetworkGraph();
  renderRegistryTable();
  document.getElementById("registry-search").addEventListener("input", renderRegistryTable);
  document.querySelectorAll("#registry-table th").forEach(th => {
    th.addEventListener("click", () => {
      const key = th.dataset.key;
      if (state.sortKey === key) state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
      else { state.sortKey = key; state.sortDir = "desc"; }
      renderRegistryTable();
    });
  });
}

function drawNetworkGraph() {
  const nodes = OFFENDER_NETWORK.nodes.map(n => ({...n}));
  const links = OFFENDER_NETWORK.links.map(l => ({...l}));
  const svg = d3.select("#network-graph");
  const width = document.getElementById("network-graph").clientWidth || 600;
  const height = 440;
  svg.attr("viewBox", `0 0 ${width} ${height}`);

  const colorFor = t => t === "primary" ? COLOR.maroon : t === "repeat" ? COLOR.amber : COLOR.textMuted;

  const simulation = d3.forceSimulation(nodes)
    .force("link", d3.forceLink(links).id(d => d.id).distance(70).strength(0.6))
    .force("charge", d3.forceManyBody().strength(-160))
    .force("center", d3.forceCenter(width / 2, height / 2))
    .force("collide", d3.forceCollide(d => 10 + d.riskScore / 6));

  const link = svg.append("g").selectAll("line").data(links).join("line").attr("stroke", COLOR.navyBorder).attr("stroke-width", d => Math.max(1, d.weight));
  const node = svg.append("g").selectAll("circle").data(nodes).join("circle")
    .attr("r", d => 6 + d.riskScore / 8).attr("fill", d => colorFor(d.type)).attr("stroke", "#0a1420").attr("stroke-width", 1.5)
    .call(drag(simulation));
  const label = svg.append("g").selectAll("text").data(nodes).join("text").attr("class", "node-label").text(d => d.label).attr("dy", -12).attr("text-anchor", "middle");

  const tooltip = d3.select("body").append("div").attr("class", "tooltip-box");
  node.on("mouseover", (event, d) => {
    tooltip.style("opacity", 1).html(`<strong>${d.label}</strong><br/>${d.district}<br/>Case: ${d.caseId}<br/>Status: ${d.status}<br/>Risk: ${d.riskScore}/100`)
      .style("left", (event.pageX + 12) + "px").style("top", (event.pageY - 10) + "px");
  }).on("mousemove", (event) => {
    tooltip.style("left", (event.pageX + 12) + "px").style("top", (event.pageY - 10) + "px");
  }).on("mouseout", () => tooltip.style("opacity", 0));

  simulation.on("tick", () => {
    link.attr("x1", d => d.source.x).attr("y1", d => d.source.y).attr("x2", d => d.target.x).attr("y2", d => d.target.y);
    node.attr("cx", d => d.x).attr("cy", d => d.y);
    label.attr("x", d => d.x).attr("y", d => d.y);
  });

  function drag(sim) {
    return d3.drag()
      .on("start", (event, d) => { if (!event.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
      .on("drag", (event, d) => { d.fx = event.x; d.fy = event.y; })
      .on("end", (event, d) => { if (!event.active) sim.alphaTarget(0); d.fx = null; d.fy = null; });
  }
}

function renderRegistryTable() {
  const q = (document.getElementById("registry-search")?.value || "").toLowerCase();
  let rows = OFFENDER_NETWORK.nodes.filter(n =>
    !q || n.label.toLowerCase().includes(q) || n.district.toLowerCase().includes(q) ||
    n.caseId.toLowerCase().includes(q) || n.status.toLowerCase().includes(q)
  );
  rows.sort((a, b) => {
    const av = a[state.sortKey], bv = b[state.sortKey];
    const cmp = typeof av === "number" ? av - bv : String(av).localeCompare(String(bv));
    return state.sortDir === "asc" ? cmp : -cmp;
  });
  document.querySelectorAll("#registry-table th").forEach(th => {
    const base = th.dataset.label;
    th.innerHTML = base + (th.dataset.key === state.sortKey ? `<span class="sort-arrow">${state.sortDir==="asc"?"▲":"▼"}</span>` : "");
  });
  document.getElementById("registry-tbody").innerHTML = rows.map(n => `
    <tr>
      <td>${n.label}</td>
      <td>${n.district}</td>
      <td style="font-family:var(--font-mono); font-size:11px;">${n.caseId}</td>
      <td><span class="badge ${n.type==='primary'?'high':n.type==='repeat'?'med':'low'}">${n.type}</span></td>
      <td style="font-size:11px; color:var(--text-muted);">${n.status}</td>
      <td>${n.riskScore}</td>
    </tr>
  `).join("") || `<tr><td colspan="6" style="color:var(--text-faint); text-align:center; padding:20px;">No matching records</td></tr>`;
}

// ---------------- Predictive Risk Scoring ----------------
function renderRisk() {
  const focus = state.selectedDistrict ? DISTRICTS.find(d => d.id === state.selectedDistrict) : null;
  const sorted = [...DISTRICTS].sort((a,b) => b.riskScore - a.riskScore);

  document.getElementById("view-risk").innerHTML = `
    <div class="grid grid-2">
      <div class="card">
        <div class="card-title">District Risk Ranking <span class="tag">MODEL v0.3</span></div>
        <div id="risk-ranking"></div>
      </div>
      <div class="card">
        <div class="card-title">${focus ? focus.name + " — Feature Contribution" : "Select a district for feature breakdown"}</div>
        <div id="risk-features"></div>
        <div class="panel-note">Illustrative weighted model: unemployment, literacy gap, incident density & seasonal trend. Swap in a trained gradient-boosted model against historical FIR + socio-economic data for production.</div>
      </div>
    </div>
  `;

  document.getElementById("risk-ranking").innerHTML = sorted.map(d => `
    <div class="risk-row">
      <div class="risk-name">${d.name}</div>
      <div class="risk-bar-track"><div class="risk-bar-fill" style="width:${d.riskScore}%; background:${riskColor(d.riskScore)}"></div></div>
      <div class="risk-num">${d.riskScore}</div>
    </div>
  `).join("");

  const target = focus || sorted[0];
  const features = [
    { label: "Unemployment rate", val: Math.min(100, Math.round(target.unemployment * 8)) },
    { label: "Literacy gap", val: Math.min(100, Math.round((100 - target.literacy) * 1.2)) },
    { label: "Incident density (YTD)", val: Math.min(100, Math.round(target.totalYTD / 12)) },
    { label: "Seasonal volatility", val: Math.min(100, 40 + (target.riskScore % 30)) },
  ];
  document.getElementById("risk-features").innerHTML = features.map(f => `
    <div class="feature-bar-row">
      <div class="feature-bar-label">${f.label}</div>
      <div class="feature-bar-track"><div class="feature-bar-fill" style="width:${f.val}%"></div></div>
      <div class="feature-bar-val">${f.val}</div>
    </div>
  `).join("");
}

// ---------------- Trend Alerts & Anomaly Detection ----------------
function renderTrends() {
  const focus = state.selectedDistrict ? DISTRICTS.find(d => d.id === state.selectedDistrict) : DISTRICTS[0];

  document.getElementById("view-trends").innerHTML = `
    <div class="grid grid-2">
      <div class="card">
        <div class="card-title">${focus.name} — Monthly Trend by Category <span class="tag">Z-SCORE ANOMALY</span></div>
        <canvas id="chart-trend-line" height="220"></canvas>
        <div class="panel-note">Points beyond ±1.8σ from the district-category mean are flagged as anomalies.</div>
      </div>
      <div class="card">
        <div class="card-title">Active Alerts <span class="tag">${ALERTS.length} TOTAL</span></div>
        <div id="alerts-list" style="max-height:420px; overflow-y:auto;"></div>
      </div>
    </div>
  `;

  new Chart(document.getElementById("chart-trend-line"), {
    type: "line",
    data: {
      labels: MONTHS,
      datasets: CRIME_TYPES.map((type, i) => ({
        label: type, data: focus.series[type],
        borderColor: [COLOR.gold, COLOR.navyBorder, COLOR.maroon, COLOR.green, COLOR.textMuted, COLOR.amber][i],
        backgroundColor: "transparent", tension: 0.3, pointRadius: 2
      }))
    },
    options: {
      plugins: { legend: { position: "bottom", labels: { color: COLOR.textMuted, font: { size: 10 }, boxWidth: 10 } } },
      scales: {
        x: { ticks: { color: COLOR.textMuted, font: { size: 10 } }, grid: { color: COLOR.navyBorder } },
        y: { ticks: { color: COLOR.textMuted, font: { size: 10 } }, grid: { color: COLOR.navyBorder } }
      }
    }
  });

  document.getElementById("alerts-list").innerHTML = ALERTS.slice(0, 25).map(a => `
    <div class="alert-item">
      <div class="alert-sev ${a.severity}"></div>
      <div class="alert-text">
        <div class="headline">${a.crimeType} spike — ${a.district}</div>
        <div class="sub">${a.month} · value ${a.value} · z=${a.zScore} · ${a.severity.toUpperCase()}</div>
      </div>
    </div>
  `).join("");
}
