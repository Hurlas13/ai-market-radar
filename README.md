# AI Market Radar & Autonomous Job Hunter

**Autonomous market-intelligence & lead-scoring engine** for solo AI automation builders.

A Next.js (App Router) command center that ingests public AI-revenue signals, scores freelance leads with an LLM (`Win Score` + `AI Solvability`), lets you draft human-in-the-loop proposals, and triggers an n8n worker agent the moment you mark a deal **Won** — shipping full-stack n8n + Supabase + LLM deliverables in 24–48 hour cycles.

Built for solo AI automation builders and technical founders who want to ship full-stack LLM + external API + database tools in 24–48 hour cycles. Import the n8n workflow JSONs, load the Supabase schema, and extend the Next.js dashboard to scrape your own markets, score your own leads, and trigger your own delivery agents.

## Contributing

We welcome contributions! See [`CONTRIBUTING.md`](CONTRIBUTING.md) for how to fork, run local checks, and submit pull requests.

## Roadmap

Upcoming open-source improvements:

- Additional job board scrapers (LinkedIn, Indeed, Wellfound) in `n8n-workflows/`
- Slack & Discord webhook alerts for new qualified leads
- Multi-LLM fallback routing across OpenAI / Anthropic / local models
- Supabase migration files under `supabase/migrations/`
- Enhanced Next.js dashboard components and charts

---

---

## What it is

| Part | Purpose |
|------|---------|
| **AI Money Radar** (`/radar`) | Discovers & ranks profitable AI-automation niches from public revenue/client-win signals (Reddit, HN, freelance feeds). |
| **Autonomous Job Hunter** (`/`) | Scouts high-solvability freelance leads, scores them, drafts tailored proposals, and fires an n8n worker agent to generate the first-draft client deliverable when you mark **Won**. |

This is **proof of shipping**: a full-stack LLM + external API (n8n webhooks) + database (Supabase Postgres + Realtime) app with real end-to-end architecture, including the n8n workflow JSONs and Supabase SQL schema reviewers can import and run.

---

## Architecture

```mermaid
flowchart LR
    subgraph DataIngestion["1. Data Ingestion (n8n)"]
    01["01 Market Radar Scraper<br/>Reddit • HN • freelance feeds<br/>Schedule 6:00 AM + webhook"] --> 02["02 Niche Clusterer<br/>LLM scores & clusters niches<br/>Schedule 6:30 AM + webhook"]
    02 --> 03["03 Job Scout & Scorer<br/>Win Score + AI Solvability<br/>Drafts solo-builder proposals<br/>Every 30 min + webhook"]
    end

    subgraph Dashboard["2. Human-in-the-Loop (Next.js + Supabase Realtime)"]
    03 --> D1["/radar — AI Money Radar<br/>Ranked niches + proof signals"]
    D1 --> D2["/ — Job Queue<br/>1-click Approve & Apply<br/>Mark Won → fire agent"]
    end

    subgraph Execution["3. Execution Trigger (n8n Worker Agent)"]
    D2 --> 04["04 Worker Agent<br/>Webhook: start-job<br/>Locks status in_progress<br/>Routes by deliverable type<br/>n8n_workflow / code_scaffold / copy_research<br/>Stages deliverable_output → review_ready"]
    end

    DB[("Supabase Postgres<br/>ai_signals • ai_niches • jobs<br/>RLS + Realtime pub")]
    DataIngestion -.->|writes signals/niches/jobs| DB
    Dashboard -.->|reads/writes jobs| DB
    Execution -.->|updates jobs + deliverable_output| DB
```

**Data Ingestion → LLM Scoring (Win Score & AI Solvability) → Human-in-the-Loop Proposal Drafting → Execution Trigger (`Mark Won`).**

### Data flow
1. **01 Market Radar Scraper** pulls public signals (Reddit, Hacker News, directory feeds), deduplicates by `source_url`, and enriches each with an LLM (niche, industry, deliverable type, monetization model, value, proof/buildability scores) into `ai_signals`.
2. **02 Niche Clusterer** aggregates the last 14 days of signals per niche, computes an `opportunity_score`, and generates 5 freelance-search keywords via LLM into `ai_niches`.
3. **03 Job Scout & Scorer** polls top niches' keywords against HN/Reddit hiring feeds, scores each lead (`win_score >= 70`, `ai_solvability >= 80`), writes a first-person solo-builder `draft_proposal`, and inserts qualified jobs into `jobs`.
4. **Next.js dashboard** (`/`) shows the job queue with realtime Supabase subscriptions. You edit/save the proposal, copy it one-click, open the listing, and **Mark Won (Start Agent)** — which hits `/api/trigger-worker` → n8n webhook.
5. **04 Worker Agent** locks the job to `in_progress`, classifies the deliverable track (`n8n_workflow` / `code_scaffold` / `copy_research`), generates the asset via LLM, and stages `deliverable_output` with `status = review_ready` for your 1-click copy/download.

---

## Tech Stack

- **Next.js 15** (App Router, Server Actions / Route Handlers), React 19, TypeScript
- **Tailwind CSS** (dark, sharp, hairline-ring house style)
- **Supabase** (Postgres + Realtime, RLS, `supabase_realtime` publication)
- **n8n** (self-hosted multi-agent pipelines: 01 Radar → 02 Clusterer → 03 Scout → 04 Worker)
- **LLM routing:** OpenAI / Anthropic / local OpenAI-compatible models (configured per workflow; demo uses `qwen2.5-coder:14b`)

---

## Repo contents

```
/n8n-workflows/          # 01-04 n8n workflow JSONs (importable into n8n)
/supabase/schema.sql     # Complete Supabase setup: tables, indexes, RLS, Realtime, seed data
/src/app/                # Next.js App Router (/, /radar, /api/sync-pipeline, /api/trigger-worker)
/src/components/         # JobQueueDashboard, MarketRadarDashboard, JobCard, DeliverableModal, …
/src/hooks/              # useJobsRealtime, useRadarRealtime (Supabase Realtime + demo fallback)
/src/lib/                # supabase client, sync-pipeline, demo-data, format
/src/types/database.ts   # TS types matching Supabase tables
/scripts/validate-workflows.mjs  # n8n workflow JSON validator
.env.example             # Copy to .env.local and fill in credentials
.gitignore               # Secrets, local config, and archive excluded
```

---

## Quickstart

### 1. Clone & install
```powershell
git clone https://github.com/Hurlas13/ai-market-radar.git
cd ai-market-radar
npm install
```

### 2. Configure environment
```powershell
Copy-Item .env.example .env.local
```
Open `.env.local` and fill in:

| Variable | Where to get it |
|----------|-----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard → Project Settings → API (server-side only) |
| `N8N_WORKER_WEBHOOK_URL` | n8n → Workflow 04 "Webhook Start Job" → Production Webhook URL |
| `N8N_HOST` | Your n8n instance (e.g. `http://localhost:5678`) |
| `N8N_WEBHOOK_SECRET` | Optional shared secret for `x-webhook-secret` header |

> **Demo mode:** If `.env.local` is not configured, the dashboard loads seeded demo data and shows a `Demo Mode` indicator — no credentials required to click through.

### 3. Load the Supabase schema
Open the **SQL Editor** in your Supabase Dashboard and run the entire contents of [`supabase/schema.sql`](supabase/schema.sql). This creates `ai_signals`, `ai_niches`, `jobs`, indexes, RLS policies, the `supabase_realtime` publication, and inserts seed data across every pipeline stage.

### 4. Import the n8n workflows
Open your n8n instance → **Workflows → Import from File** for each file in `/n8n-workflows/`:
- `01_market_radar_scraper.json`
- `02_niche_clusterer.json`
- `03_job_scout_and_scorer.json`
- `04_worker_agent.json`

Bind your Supabase + OpenAI (or OpenAI-compatible) credentials inside each workflow, set `N8N_WORKER_WEBHOOK_URL` in `.env.local` from workflow 04's Production Webhook URL, then activate all 4.

### 5. Run locally & verify
```powershell
npm run validate:workflows   # validates all 4 n8n workflow JSONs
npm run typecheck            # tsc --noEmit
npm run lint                 # ESLint
npm run build                # Next.js production build (zero errors)
npm run dev                  # start dev server
```

Open [http://localhost:3000](http://localhost:3000) for the **Job Queue** and [http://localhost:3000/radar](http://localhost:3000/radar) for the **AI Money Radar**.

---

## Verification

| Check | Result |
|-------|--------|
| `npm run typecheck` | ✅ Pass |
| `npm run lint` | ✅ No issues |
| `npm run validate:workflows` | ✅ All 4 n8n workflows valid |
| `npm run build` | ✅ Compiles cleanly (zero TS/lint/build errors) |
| Secrets committed | ✅ None — `.env.local` excluded via `.gitignore` |

---

## About the builder

I'm Damian Hurley, a full-stack AI builder (Next.js, React, Python, Node, Supabase, n8n) shipping production LLM + external API + database tools in 24–48 hour cycles. This repo is the live, runnable proof.

- **Email:** Damo_hurley92@hotmail.com
- **Portfolio:** https://hurleyaiautomation.com.au
- **Location:** Australia (AEST) — async overnight shipping: specs dropped at end of US workday are waiting as a working v1 the next morning.

---

## License

MIT. Use it, fork it, ship it.