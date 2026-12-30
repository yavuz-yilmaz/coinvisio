> Historical source-project documentation retained for context; statements about deployments, benchmarks and scaling are not independently validated for this portfolio edition. See [current architecture](architecture.md).

# CoinVisio Architecture Technical Analysis

CoinVisio represents a modern, entirely cloud-native, and serverless ecosystem structured around decoupled microservices. Below is a detailed breakdown of the system architecture, its deployment strategies, and the flow of data across the different layers of the infrastructure.

## 1. System Overview

The system strictly adheres to the microservices/serverless paradigm:
- **Database Layer:** Supabase (Cloud PostgreSQL) serves as the persistent, centralized source of truth.
- **Data Pipeline & AI Engine (CoinVisioBrain):** Hosted on Hugging Face Spaces (or similar containerized environments) executing intensive background tasks.
- **Backend API Gateway (Worker):** Cloudflare Workers acting as the Edge CDN and routing requests.
- **Frontend App:** A React application deployed on Cloudflare Pages, offering a low-latency user interface via CDN delivery.

---

## 2. Infrastructure Components

### 2.1 Supabase (Database Layer)
*   **Role:** The central data layer. It manages user authentication, stores historical and real-time cryptocurrency data (OHLCV), market regimes, generated anomalies, AI signals, and chat interactions.
*   **Decoupling:** Both the AI Brain and the Edge Worker API integrate directly with Supabase via REST wrappers, eliminating the need for a traditional central application server.

### 2.2 Cloudflare Pages (Frontend CDN)
*   **Repository:** `apps/web/`
*   **Tech Stack:** React, Vite, TailwindCSS.
*   **Role:** The frontend is statically built and distributed globally via Cloudflare's Edge Network. It provides high availability and insanely fast load times. All dynamic requests are cleanly delegated to the Edge API Worker limit overhead.

### 2.3 Cloudflare Worker (Edge Backend)
*   **Repository:** `apps/worker/`
*   **Domain:** `<configured-worker-host>`
*   **Role:** Acts as the primary API Gateway and validation layer between the frontend and the database.
*   **Mechanism:** Written in JavaScript and leveraging Cloudflare Durable Objects (`RateLimiterDO`), the Worker lives extremely close to the user on CDN edge nodes. 
*   **Modules / Routes:**
    *   `auth.js`: Handles user registrations, logins, and validations.
    *   `coin.js`: Serves crypto data.
    *   `insight.js` / `recommendation.js`: Exposes AI-generated data securely from Supabase to the frontend.
    *   `iris.js`: The routing pathway to the LLM backend.
    *   `notification.js`: Connects to CRON schedules built into the Worker (`0 * * * *`) alongside Durable Object rate limiting.

### 2.4 CoinVisioBrain (AI & Data Pipeline)
*   **Repository:** `services/brain/`
*   **Deployment Target:** Hugging Face Spaces
*   **Role:** An independent, intensive microservice ecosystem executing Python tasks. It acts completely independently from the frontend.
*   **Core Services:**
    1.  **Data Fetcher (`data_pipeline/fetcher.py`):** Runs asynchronously to fetch current ticker data and ingest it into Supabase.
    2.  **Iris AI Chatbot (`modules/iris.py`):** Integrates with `Groq` and `Tavily` to perform real-time crypto queries. 
    3.  **Analytics Engines (`market_regime.py`, `recommender.py`, `anomaly.py`):** Process raw data into "smart signals".
    4.  **Redis Streaming:** Integrates tightly with a Redis database to map active session IDs to LLM token streams. This ensures the frontend can consume "Typewriter" effect responses instantly via WebSockets/SSE without buffering timeouts.
*   **Loop Architecture:** Driven by `main.py`, it executes hourly CRON-like cycles locally (Sync -> Analyze -> Push to Supabase).

---

## 3. Data Flow & Microservice Interaction

A typical feature flow within this architecture demonstrates severe decoupling:
1.  **Data Ingestion (Brain):** The CoinVisioBrain loop awakens. `fetcher.py` pulls data from APIs (Yahoo/CoinGecko) and writes to Supabase.
2.  **AI Aggregation (Brain):** The analysis loops run, calculate "Bullish/Bearish" tendencies, and push `smart_signals` back to Supabase. The Brain goes back to sleep.
3.  **User Request (Frontend):** A user navigates to `<configured-web-host>`. The JS bundle is delivered from the nearest Cloudflare CDN node in milliseconds.
4.  **API Routing (Worker):** The React app hits `<configured-worker-host>`. The Cloudflare Worker intercepts the request, checks CORS and Rate Limits (Durable Objects), fetches the newly generated signals from Supabase, and returns the payload to the user in a fraction of a second.

## 4. Strengths of the Implementation
1.  **Unlimited Scalability:** Traffic bursts on the frontend have 0 impact on the expensive AI infrastructure. Cloudflare absorbs HTTP requests, while HuggingFace handles async ML loads.
2.  **Edge Performance:** Code runs on Cloudflare's Edge, removing traditional geographical latency compared to standard AWS/GCP regions.
3.  **Resilience:** If the Iris AI goes down or Groq rate limits, the rest of the application (Charts, Authentications, Historical data) remains perfectly operational.
