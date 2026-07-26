/**
 * SYNTHETIC DEMO DATA
 * ---------------------------------------------------------------
 * All district crime figures, offender names, and network links in
 * this file are SYNTHETICALLY GENERATED for demonstration purposes
 * only. No real case records, FIR data, or personal information is
 * used. In production this file is replaced by an API layer reading
 * from the actual CCTNS / e-FIR data warehouse (see README).
 * ---------------------------------------------------------------
 */

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const CRIME_TYPES = ["Theft","Burglary","Chain Snatching","Assault","Cybercrime","Narcotics"];

// Karnataka districts with approximate centroid coordinates
const DISTRICTS = [
  { id: "blr-urban",  name: "Bengaluru Urban",   lat: 12.9716, lng: 77.5946, population: 9621551, literacy: 87.7, unemployment: 6.2 },
  { id: "blr-rural",  name: "Bengaluru Rural",   lat: 13.2846, lng: 77.5806, population: 990923,  literacy: 79.2, unemployment: 5.1 },
  { id: "mysuru",     name: "Mysuru",            lat: 12.2958, lng: 76.6394, population: 3001127, literacy: 82.6, unemployment: 4.8 },
  { id: "mangaluru",  name: "Dakshina Kannada",  lat: 12.9141, lng: 74.8560, population: 2089649, literacy: 89.7, unemployment: 3.9 },
  { id: "belagavi",   name: "Belagavi",          lat: 15.8497, lng: 74.4977, population: 4779661, literacy: 74.6, unemployment: 5.6 },
  { id: "kalaburagi", name: "Kalaburagi",        lat: 17.3297, lng: 76.8343, population: 2566326, literacy: 68.8, unemployment: 8.1 },
  { id: "hubballi",   name: "Dharwad",           lat: 15.3647, lng: 75.1240, population: 1847023, literacy: 80.1, unemployment: 5.4 },
  { id: "tumakuru",   name: "Tumakuru",          lat: 13.3392, lng: 77.1139, population: 2678980, literacy: 75.9, unemployment: 6.7 },
  { id: "ballari",    name: "Ballari",           lat: 15.1394, lng: 76.9214, population: 2452595, literacy: 68.7, unemployment: 9.3 },
  { id: "shivamogga", name: "Shivamogga",        lat: 13.9299, lng: 75.5681, population: 1755512, literacy: 81.3, unemployment: 5.0 }
];

// Seeded pseudo-random generator so numbers are stable across reloads
function seededRandom(seed) {
  let s = seed;
  return function () {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function buildMonthlySeries(baseline, volatility, rand, anomalyMonth) {
  return MONTHS.map((m, i) => {
    let value = baseline + Math.sin(i / 2) * volatility * 0.4 + (rand() - 0.5) * volatility;
    if (anomalyMonth === i) value *= 1.9; // injected spike for anomaly detection demo
    return Math.max(4, Math.round(value));
  });
}

// Build per-district, per-crime-type monthly series
DISTRICTS.forEach((d, idx) => {
  const rand = seededRandom(idx * 97 + 13);
  d.series = {};
  CRIME_TYPES.forEach((type, tIdx) => {
    const baseline = 15 + (d.unemployment * 2.2) + tIdx * 3 + (idx % 3) * 4;
    const volatility = 6 + tIdx;
    const anomalyMonth = (idx + tIdx) % 5 === 0 ? 8 + (idx % 3) : -1; // some series get a spike
    d.series[type] = buildMonthlySeries(baseline, volatility, rand, anomalyMonth);
  });
  d.totalYTD = Object.values(d.series).reduce((sum, arr) => sum + arr.reduce((a, b) => a + b, 0), 0);
  d.riskScore = Math.min(97, Math.round(
    (d.unemployment * 4.1) +
    (100 - d.literacy) * 0.6 +
    (d.totalYTD / 90) +
    (idx % 4) * 2
  ));
});

// Offender network — synthetic nodes/edges for link analysis demo
const OFFENDER_FIRST = ["A.","B.","R.","S.","K.","M.","P.","V.","D.","N."];
const OFFENDER_LAST = ["Kumar","Reddy","Naik","Shetty","Gowda","Rao","Patil","Iyer","Hegde","Nair"];

function genOffenderNetwork() {
  const nodes = [];
  const links = [];
  let nodeId = 0;
  DISTRICTS.slice(0, 6).forEach((d, dIdx) => {
    const rand = seededRandom(dIdx * 31 + 7);
    const clusterSize = 4 + Math.floor(rand() * 3);
    const clusterNodes = [];
    for (let i = 0; i < clusterSize; i++) {
      const isPrimary = i === 0;
      const node = {
        id: `N${nodeId++}`,
        label: `${OFFENDER_FIRST[Math.floor(rand()*10)]} ${OFFENDER_LAST[Math.floor(rand()*10)]}`,
        district: d.name,
        type: isPrimary ? "primary" : (rand() > 0.6 ? "repeat" : "associate"),
        offenseCount: isPrimary ? 6 + Math.floor(rand()*6) : 1 + Math.floor(rand()*4),
        riskScore: isPrimary ? 70 + Math.floor(rand()*25) : 20 + Math.floor(rand()*50)
      };
      nodes.push(node);
      clusterNodes.push(node);
    }
    // connect cluster as a loose network around the primary node
    for (let i = 1; i < clusterNodes.length; i++) {
      links.push({ source: clusterNodes[0].id, target: clusterNodes[i].id, weight: 1 + Math.floor(rand()*4) });
      if (i > 1 && rand() > 0.5) {
        links.push({ source: clusterNodes[i-1].id, target: clusterNodes[i].id, weight: 1 + Math.floor(rand()*2) });
      }
    }
  });
  return { nodes, links };
}

const OFFENDER_NETWORK = genOffenderNetwork();

// Anomaly / trend alerts derived from injected spikes
function computeAlerts() {
  const alerts = [];
  DISTRICTS.forEach(d => {
    CRIME_TYPES.forEach(type => {
      const series = d.series[type];
      const mean = series.reduce((a,b)=>a+b,0) / series.length;
      const variance = series.reduce((a,b)=>a + Math.pow(b-mean,2), 0) / series.length;
      const std = Math.sqrt(variance);
      series.forEach((val, i) => {
        const z = std > 0 ? (val - mean) / std : 0;
        if (z > 1.8) {
          alerts.push({
            district: d.name,
            crimeType: type,
            month: MONTHS[i],
            value: val,
            zScore: Math.round(z * 100) / 100,
            severity: z > 2.4 ? "critical" : "warning"
          });
        }
      });
    });
  });
  return alerts.sort((a,b) => b.zScore - a.zScore);
}

const ALERTS = computeAlerts();

// Case IDs / station assignment for offender registry table
(function enrichOffenders() {
  const rand = seededRandom(555);
  OFFENDER_NETWORK.nodes.forEach((n, i) => {
    const yr = 2024 + Math.floor(rand() * 3);
    n.caseId = `KSP/${yr}/${String(1000 + i * 7 + Math.floor(rand()*90)).slice(0,5)}`;
    n.status = n.riskScore >= 70 ? "Under Surveillance" : n.riskScore >= 40 ? "Under Investigation" : "Cleared/Monitoring";
  });
})();

// Live FIR ticker feed — simulated recent-incident stream for the command header
const TICKER_TEMPLATES = [
  ["Theft", "reported near"], ["Chain snatching", "reported near"],
  ["Suspicious activity", "flagged near"], ["Burglary", "reported near"],
  ["Cybercrime complaint", "filed at"], ["Traffic-linked assault", "reported near"],
  ["Narcotics tip-off", "received near"], ["Missing person", "reported at"]
];
const LOCATIONS = ["MG Road", "Whitefield", "Hebbal", "KR Market", "Jayanagar", "Yeshwanthpur",
  "Vidyaranyapura", "Rajajinagar", "Mysuru Palace Rd", "Hubballi Bus Stand", "Belagavi Fort Rd",
  "Kalaburagi Station Rd", "Ballari Circle", "Shivamogga Market"];

function genTickerFeed(n = 14) {
  const rand = seededRandom(909);
  const items = [];
  for (let i = 0; i < n; i++) {
    const [label, verb] = TICKER_TEMPLATES[Math.floor(rand() * TICKER_TEMPLATES.length)];
    const loc = LOCATIONS[Math.floor(rand() * LOCATIONS.length)];
    const minsAgo = Math.floor(rand() * 180) + 1;
    items.push({ text: `${label} ${verb} ${loc}`, minsAgo });
  }
  return items.sort((a, b) => a.minsAgo - b.minsAgo);
}
const TICKER_FEED = genTickerFeed();

