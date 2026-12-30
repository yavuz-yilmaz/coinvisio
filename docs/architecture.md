# Architecture

The portfolio edition keeps the original project's three main runtime boundaries, reorganized into a monorepo. Deployments listed below describe intended targets, not active services.

| Component | Location | Responsibilities |
| --- | --- | --- |
| Web app | `apps/web/` | React/Vite UI, authentication screens, dashboard, charts, watchlists, local fixture demo |
| Edge API | `apps/worker/` | Hono routes, auth middleware, CORS, Supabase repositories and Cloudflare Durable Object rate limiting |
| Analytics service | `services/brain/` | Python ingestion, feature extraction, statistical models, scheduled analysis and Iris LLM integration |
| Database | `database/` | Existing SQL migration references for a user-provisioned Supabase/PostgreSQL instance |

```mermaid
flowchart LR
    User --> Web["React / Vite"]
    Web --> Worker["Cloudflare Worker / Hono"]
    Worker --> Auth["Authentication & rate limiter"]
    Auth --> DB[("Supabase / PostgreSQL")]
    Sources["Configured market data sources"] --> Brain["Python analytics"]
    Brain --> DB
    Brain --> LLM["Configured LLM/search providers"]
    LLM --> Redis[("Redis streams")]
    Redis --> Worker
    Web -. "credential-free fixture route" .-> Demo["Local synthetic demo"]
```

## Data flow

The analytics service ingests prices and other features, generates model outputs, and stores results in PostgreSQL. The API validates requests, applies rate limits and fetches data. The web UI renders responses. Iris has separate streaming support.

The `/demo` page is intentionally isolated: it uses deterministic local data and does not require Supabase, Cloudflare, an LLM provider, or live crypto prices. It is not a simulated authentication bypass; the original protected routes still require a real configured account.

## Deployment and boundaries

- Each service is configured independently using its example environment file.
- No original API host or production secret is needed for the local demo.
- Cloudflare deployments are intentionally not automatic in the new repo. CI compiles/tests source only.
- The upstream repository contains an alternative Docker Compose microservice layout and a standalone Iris deployment. These are retained for reference and require separate configuration and verification.
- The original SQL migration files are partial context; provision a new database and review schema/RLS before enabling live integration.
