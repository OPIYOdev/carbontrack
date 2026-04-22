# EPRA CarbonTrack

> Institutional fleet carbon accounting, scenario modelling, and policy reporting for Kenya NDC 3.0 compliance.

**Live stack:** React + Vite + Netlify Functions (serverless) + Claude API  
**No separate backend.** One Netlify Function acts as a secure proxy for the AI layer.

---

## Features

| Tab | What it does |
|-----|-------------|
| **Overview** | KPI cards, emissions donut by fleet type, NDC 2022–2030 trajectory |
| **Fleet Manager** | Searchable/sortable table of all 50 vehicles with emission bars |
| **Carbon Calculator** | Live IPCC Tier 1 calculator — pick vehicle type, fuel, distance |
| **AI Analyst** | Claude analyses your fleet, cites every finding, flags distributional impacts |
| **Scenario Modeler** | BAU vs EV fleet vs Route consolidation vs Modal shift — charts + NDC table |
| **Policy Report** | Print-ready EPRA submission document with regulatory citations |

---

## Local development

### Prerequisites
- Node.js ≥ 18
- Netlify CLI (for the serverless function in dev)

```bash
# Install Netlify CLI globally
npm install -g netlify-cli

# Clone / unzip project, then:
cd carbontrack
npm install

# Create local environment file
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# Run everything together (Vite + Netlify Functions)
netlify dev
```

App runs at **http://localhost:8888**

> **Note:** Without the API key, all tabs except "AI Analyst" work fully. The AI tab shows an error until the key is set.

---

## Deploy to Netlify

### Option A — Netlify UI (recommended for first deploy)

1. Push this folder to a GitHub repo
2. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import from Git**
3. Select your repo
4. Build settings are auto-detected from `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Click **Deploy site**
6. Go to **Site settings → Environment variables → Add variable:**
   - Key: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-...`
7. Trigger a redeploy — done.

### Option B — Netlify CLI

```bash
netlify login
netlify init          # link to new or existing site
netlify env:set ANTHROPIC_API_KEY sk-ant-...
netlify deploy --prod
```

---

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes (AI tab only) | Your Anthropic API key. Never commit this. |

Set in Netlify UI: **Site settings → Environment variables**  
Set locally: copy `.env.example` to `.env` and fill in.

---

## Architecture

```
carbontrack/
├── src/
│   ├── App.jsx                    # Navigation shell
│   ├── main.jsx                   # React entry point
│   ├── index.css                  # Global styles + CSS variables
│   ├── data/
│   │   └── fleet.js               # 50-vehicle synthetic fleet + IPCC factors + NDC constants
│   ├── utils/
│   │   └── emissions.js           # IPCC Tier 1 accounting engine + 4 scenario calculators
│   └── components/
│       ├── Overview.jsx            # Dashboard — KPIs, charts, NDC trend
│       ├── FleetManager.jsx        # Fleet table with search/filter/sort
│       ├── Calculator.jsx          # Single-vehicle carbon calculator
│       ├── AIAnalyst.jsx           # Claude API consumer — calls Netlify Function
│       ├── ScenarioModeler.jsx     # Scenario comparison charts
│       └── PolicyReport.jsx        # Print-ready regulatory report
├── netlify/
│   └── functions/
│       └── analyze.js             # Serverless Claude proxy (holds API key server-side)
├── netlify.toml                   # Build + redirect config
├── vite.config.js                 # Vite + dev proxy config
├── package.json
└── index.html
```

### Why a Netlify Function?

The Anthropic API key must never be exposed in client-side JavaScript — anyone could extract it from the browser bundle and run up your bill.

The `netlify/functions/analyze.js` function:
- Receives fleet summary JSON from the React app
- Attaches the `ANTHROPIC_API_KEY` from environment (server-side only)
- Calls `api.anthropic.com/v1/messages`
- Returns the parsed AI response

---

## Methodology

| Item | Detail |
|------|--------|
| Standard | IPCC 2006 Guidelines for National GHG Inventories, Volume 2 Energy, Chapter 3 |
| Tier | Tier 1 (activity data × default emission factor) |
| Petrol EF | 0.00231 tCO₂eq/litre (IPCC 2006 Table 3.2.1) |
| Diesel EF | 0.00268 tCO₂eq/litre (IPCC 2006 Table 3.2.1) |
| CNG EF | 0.00202 tCO₂eq/litre (IPCC 2006 Table 3.2.1) |
| Electric EF | 0.0003 tCO₂eq/kWh equiv (EPRA Grid Intensity Report 2022) |
| Fleet data | Synthetic — shaped on GIZ Kenya Vehicle Fleet Study 2021 + KNBS Statistical Abstract 2022 |
| Uncertainty | ±15–25% individual vehicle; ±8–12% fleet aggregate |

---

## Regulatory alignment

- **Energy Act No. 1 of 2019** — EPRA mandate for data-driven regulation
- **Climate Change Act 2016 (Cap 387A)** — institutional GHG reporting
- **Kenya NDC 3.0** — 35% below BAU by 2035; transport target 16.3 MtCO₂eq by 2030
- **EMCA** — environmental safeguards for transport operations

---

## Roadmap

| Phase | Timeline | Key milestone |
|-------|----------|---------------|
| Pilot | 0–6 months | One county government fleet, one SACCO |
| Scale | 6–18 months | EPRA mandates reporting template; tool becomes submission interface |
| Integration | 18–36 months | MCP integration with NTSA registry + fuel marketer APIs |

---

## License

Built for the EPRA Transport Decarbonisation Hackathon. Demonstration use only.  
Data is synthetic. Real deployment requires verified fleet records and EPRA data governance approval.
