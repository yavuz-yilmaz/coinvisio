<div align="center">

<img src="apps/web/public/logotransparan.png" alt="CoinVisio logo" width="104"/>

# CoinVisio · Portfolio Edition

**An educational market-intelligence workspace combining a React interface, edge APIs, and a Python analytics pipeline.**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)
![Python](https://img.shields.io/badge/Python-Analytics-3776AB?logo=python&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white)
![Demo](https://img.shields.io/badge/Demo-Synthetic%20data-2563EB)

[Quick start](#quick-start) · [Architecture](#architecture) · [Screenshots](#screenshots) · [Contributions](#provenance--scope)

</div>

## At a glance

CoinVisio explores how a market-data pipeline, an edge API, and a modern web application fit together. This edition is a separately maintained, sanitized portfolio adaptation of a collaborative project. It preserves the original technical architecture and adds an offline, reproducible interface demonstration.

| Layer | Implementation |
| :-- | :-- |
| Frontend | React, Vite, Tailwind CSS, Recharts, i18next |
| Edge backend | Cloudflare Workers, Hono, JWT middleware, Durable Objects and rate limiting |
| Analytics | Python, pandas, scikit-learn, feature extraction and anomaly detection |
| Data & streaming | PostgreSQL/Supabase, Redis, configurable data and LLM integrations |
| Engineering | Separate packages, environment templates, unit tests, build checks and documentation |

## Screenshots

The screenshots below show the real local application rendering. The dashboard uses **clearly labeled synthetic fixtures** — not live cryptocurrency prices, trading recommendations or a real user account.

![CoinVisio desktop market overview](docs/screenshots/dashboard.png)

<details>
<summary><strong>Landing page and mobile preview</strong></summary>

| Landing page | Mobile market overview |
| :---: | :---: |
| <img src="docs/screenshots/landing.png" alt="CoinVisio landing page" width="640"/> | <img src="docs/screenshots/mobile.png" alt="CoinVisio mobile market overview" width="210"/> |

</details>

## Features

- **Market overview:** a locally reproducible dashboard, synthetic price series and interactive asset selection.
- **Watchlist & chart controls:** search assets and change the 24-hour, 7-day or 30-day fixture window.
- **Edge API:** modular Hono routes, input validation, auth middleware, and Durable Object rate limiting.
- **Analytics modules:** existing regression, market-regime clustering and anomaly-detection methods.
- **Iris AI:** existing retrieval and streaming interfaces, configurable separately.
- **Portable development:** example environments, no embedded production credentials, and no automatic deployment to the original infrastructure.

## Architecture

```mermaid
flowchart LR
  U[Browser] --> W["React / Vite"]
  W --> E["Cloudflare Worker / Hono"]
  E --> D[("Supabase / PostgreSQL")]
  S["Configured market data"] --> B["Python analytics"]
  B --> D
  B --> L["LLM / search providers"]
  L --> R[("Redis")]
  R --> E
  W -. "local fixture mode" .-> F["Demo dashboard"]
```

See [architecture details](docs/architecture.md) and [analytics notes](docs/analytics.md).

## Repository layout

```text
coinvisio-portfolio/
├── apps/
│   ├── web/            # React UI and credential-free demo
│   └── worker/         # Hono API, middleware, services and tests
├── services/
│   └── brain/          # Python ingestion, analytics and Iris integrations
├── database/           # Existing SQL migration references
├── docs/
│   ├── architecture.md
│   ├── analytics.md
│   └── screenshots/
├── .github/workflows/  # Verification only; no automatic deployment
├── CONTRIBUTIONS.md
└── README.md
```

## Quick start

### Credential-free demo

Node.js 22 or newer is recommended. Clone this repository, then:

```sh
cd apps/web
npm ci --legacy-peer-deps
npm run dev
```

Open **[http://localhost:5173/demo](http://localhost:5173/demo)**. The demo does not require registration, real API keys, Supabase, or a Python service. It is intentionally isolated from the live authenticated application.

To verify the frontend:

```sh
npm run test:demo
npm run build
```

### Configure the full stack separately

| Service | Environment template | Local entry point |
| :-- | :-- | :-- |
| Web | `apps/web/.env.example` → `.env` | `npm run dev` |
| Worker | `apps/worker/.dev.vars.example` → `.dev.vars` | `npm ci && npm run dev` |
| Brain | `services/brain/.env.example` → `.env` | Configure dependencies and database before starting `main.py` |

The full application requires your own database schema, authorized API credentials and service endpoints. The original live infrastructure was not connected to this edition. Review the SQL, row-level security, provider usage and deployment configuration before starting it.

## Verification

| Check | Status |
| :-- | :-- |
| Production React build | Passed |
| Synthetic fixture unit tests | 3 passed |
| Worker utility tests | 5 passed |
| Python source syntax compilation | Passed |
| Local browser: landing CTA, asset/filter/timeframe, responsive viewport | Passed; no uncaught page errors |
| Worker runtime integration tests | Not verified locally; the local workerd process failed to start |
| Live backend/market data/LLM integration | Not connected or verified |

The GitHub workflow runs the verified build, unit tests and Python syntax check. Worker integration is available separately via `cd apps/worker && npm test`; it requires a compatible local workerd runtime. Screenshots were taken from a local preview, not a production deployment. The analytics methods are educational; no predictive or financial performance is claimed.

## Provenance & scope

Originally a collaborative CoinVisio project, adapted with permission into this independently maintained portfolio edition by **Yavuz Selim Yılmaz**. The previous repository and history remain intact. Contributions demonstrated by Yavuz's original commits include Durable Object rate limiting, authentication middleware, internationalization, candlestick chart improvements and UI work.

This edition's new history records genuine import, sanitation, restructuring, local demo, testing and documentation work rather than reconstructing the previous development timeline. See [contribution and provenance notes](CONTRIBUTIONS.md).

**Educational software project. Not investment advice.** The demo contains only synthetic data and does not execute transactions.
