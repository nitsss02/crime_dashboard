# Karnataka State Police — AI Crime Analytics & Visualization Platform

**Datathon 2026 · Challenge 02 — Advanced Prototype**

A fully working, KSP-branded command console for statewide crime intelligence:
geospatial hotspot detection, offender network & link analysis with a searchable
case registry, predictive risk scoring, and automated anomaly alerts — with a
live incident ticker, toast notifications, printable reports, and a responsive
mobile layout.

> **Data note:** ships with a synthetic dataset (`js/data.js`) so it runs and
> demos instantly. No real FIR/CCTNS/personal data is used. See
> [Connecting Real Data](#connecting-real-data) to wire it to live sources.

---

## What's new in this version

- **Fully self-contained — no external CDN dependency.** Leaflet, D3, Chart.js, and
  all fonts are vendored locally under `vendor/`. Earlier versions loaded these
  from a public CDN, which can be blocked by sandboxed preview panes, corporate
  networks, or venue wifi — causing charts to silently fail to render. This
  version works the same whether you open it locally, deploy it, or view it
  offline (the only thing that still needs internet is the live map's base
  tiles, which is normal for any online map).
- **KSP branding** — maroon/gold/navy command-console theme, custom crest badge,
  bilingual (Kannada/English) header, subtle shield-and-seal watermark motif,
  "Datathon 2026" tag.
- **Refreshed UI/UX** — proper SVG icon set (sidebar, header, KPI cards) instead
  of text symbols, card hover elevation, smooth fade-in transitions between
  views, custom favicon.
- **Access gate** — restricted-access sign-in screen (demo mode: any credentials
  work) before entering the console; sign-out returns to the gate.
- **Live incident ticker** — auto-scrolling marquee of simulated recent incidents
  under the header.
- **Toast alerts** — critical anomaly alerts surface as dismissible toasts with a
  live bell counter, in addition to the Trend Alerts feed.
- **Offender Registry** — the Network Analysis view now has a **Graph View / Registry
  Table** toggle: a searchable, sortable table (name, district, case ID, type,
  status, risk) alongside the force-directed link-analysis graph.
- **Animated KPIs** — Overview stat cards count up on load.
- **Export Report** — one-click print-to-PDF with a dedicated print stylesheet
  (chrome/sidebar hidden, clean report layout).
- **Responsive** — collapsible sidebar with a hamburger toggle on narrow screens.

## Problem Statement

Current crime-record systems are siloed and rely on manual, district-by-district
reporting, blocking advanced analytics and proactive policing.

## Key Features

| Module | What it does |
|---|---|
| Command Overview | Statewide KPIs (animated), district incident volume, crime-category mix |
| Hotspot Detection | Geospatial map, density-scaled markers per district |
| Network Analysis & Registry | Force-directed offender graph **+** searchable/sortable case registry table |
| Predictive Risk Scoring | Explainable, weighted district risk index with feature breakdown |
| Trend Alerts & Anomaly Detection | Z-score based spike detection, live feed, toast notifications |

## Tech Stack

- Vanilla HTML5 / CSS3 / JavaScript (ES6) — zero build step
- Leaflet.js (mapping) · D3.js (network graph) · Chart.js (charts)
- Fonts: Rajdhani (display), Inter (body), IBM Plex Mono (data/telemetry)
- Deployment target: Zoho Catalyst Web Client (static hosting)

## Running Locally

```bash
git clone <your-repo-url>
cd crime-analytics
python3 -m http.server 8080
# visit http://localhost:8080
```

Or just open `index.html` directly (serving avoids `file://` restrictions in
some browsers, so the server option is recommended).

## Deploying on Zoho Catalyst (required for submission)

1. Install the CLI: `npm install -g zcatalyst-cli`
2. `catalyst login` and `catalyst init` inside this folder — choose **Web Client**
   as the component type when prompted.
3. Point the Web Client's source folder at this project root (containing
   `index.html`, `css/`, `js/`).
4. `catalyst deploy` — Catalyst will give you a public HTTPS URL. That URL is
   what goes in the **Prototype Deployed Link** field.
5. No Catalyst Functions/Data Store are required for the prototype as shipped
   (all logic is client-side); they're listed as roadmap items for the real-data
   version.

## Project Structure

```
crime-analytics/
├── index.html            # App shell: access gate, header, ticker, nav, views
├── client-package.json   # Required by Zoho Catalyst Web Client Hosting
├── css/
│   ├── style.css          # KSP command-console theme + responsive + print styles
│   └── fonts.css          # Local @font-face declarations (no Google Fonts CDN)
├── js/
│   ├── data.js             # Synthetic dataset, risk/anomaly computation, ticker feed
│   └── app.js              # All view rendering + interactivity
├── vendor/                # Self-hosted libraries — no external CDN calls
│   ├── leaflet/             # Leaflet.js + CSS + marker images
│   ├── d3/                  # D3.js
│   ├── chartjs/             # Chart.js
│   └── fonts/                # Rajdhani, Inter, IBM Plex Mono (woff2)
└── README.md
```

## Connecting Real Data

Replace `js/data.js`'s static arrays with fetch calls against your data
warehouse, keeping the same shape (`DISTRICTS`, `OFFENDER_NETWORK`, `ALERTS`,
`TICKER_FEED`). Suggested production sources: CCTNS crime records, ERSS-112
dispatch logs, e-FIR portal, and district census/socio-economic indicators.
The risk score and anomaly detection are explainable baselines (weighted
composite, z-score thresholding) meant to be swapped for trained models
(gradient-boosted trees / isolation forest) once historical labeled data is
available — the view layer doesn't need to change.

## Roadmap

- Real authentication (replace demo gate) with role-based access
- Real-time CCTNS/e-FIR ingestion pipeline
- Trained ML models for risk scoring and anomaly detection
- Mobile field app for beat officers
- Scheduled/automated report generation

---
*Submitted for the Karnataka State Police Datathon 2026 — Challenge 02.*
