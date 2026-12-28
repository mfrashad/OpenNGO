# Open NGO Directory

An open, crowdsourced directory of Malaysian NGOs and volunteer opportunities — a [buildforpublic.com](https://buildforpublic.com) project. Free to search, free to build on.

![Open NGO Directory](web/public/og.png)

**[openngo.my](https://openngo.my)** — 190+ NGOs · 730+ volunteer roles · Public REST API · MCP support

---

## What this is

Open NGO Directory is an open-source web app and dataset that makes it easy to discover Malaysian civil society organisations and volunteer roles. It provides:

- **A searchable directory** at [openngo.my](https://openngo.my) — filter by location, sector, and cause
- **A free public REST API** — build apps on top of the data
- **MCP (Model Context Protocol) support** — use the data directly in AI assistants
- **An open dataset** — MIT-licensed code, CC-BY-NC-4.0 data

Data is sourced from [wikiimpact.com](https://www.wikiimpact.com) with full attribution preserved.

---

## Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 15 (App Router), Tailwind CSS v4 |
| API | Next.js Route Handlers (`/api/v1/*`) — no separate backend |
| Data | JSON files bundled at build time, refreshed by a Python scraper |
| Scraper | Python + httpx + SQLite, deployed on [Fly.io](https://fly.io) |
| Analytics | PostHog (optional) |
| Hosting | Vercel (frontend) + Fly.io (scraper) |

---

## API

Base URL: `https://openngo.my/api/v1` · OpenAPI spec: `https://openngo.my/api/openapi.json`

| Endpoint | Description |
|----------|-------------|
| `GET /companies` | List NGOs — params: `q`, `include_english`, `location`, `type`, `category`, `limit`, `offset` |
| `GET /jobs` | List volunteer roles — params: `q`, `location`, `category`, `limit`, `offset` |
| `GET /listings/{slug}` | Single NGO or role |
| `GET /taxonomies/{taxonomy}` | Filter terms — `location`, `category`, `company-type`, `job-qualification`, `job-vacancy-type` |
| `POST /submit` | Submit a new NGO for review |

All collection responses are enveloped: `{ "data": [...], "meta": { "total", "limit", "offset" } }`. Single resources return `{ "data": {...} }`. Errors return `{ "error": { "code", "message" } }`.

```bash
# Search education NGOs in KL
curl 'https://openngo.my/api/v1/companies?location=kuala-lumpur&category=education'

# Filter by organisation type
curl 'https://openngo.my/api/v1/companies?type=ngo'

# Single listing
curl 'https://openngo.my/api/v1/listings/teach-for-malaysia'
```

---

## Local development

### Prerequisites

- [Node.js](https://nodejs.org) 20+ and [Bun](https://bun.sh) (frontend)
- [uv](https://docs.astral.sh/uv/) (Python scraper — optional, only needed to refresh data)

### Setup

```bash
# 1. Clone the repo
git clone https://github.com/mfrashad/OpenNGO.git
cd openngo

# 2. Install frontend dependencies
cd web && bun install && cd ..

# 3. Copy and configure environment variables
cp web/.env.local.example web/.env.local
# Edit web/.env.local — RESEND_API_KEY is only needed for submission emails

# 4. Start the dev server
make dev
# → http://localhost:3010
```

The frontend reads data from `web/src/data/*.json`. These files are committed and updated via the scraper pipeline — you do not need to run the scraper to develop locally.

---

## Optional English matches

Search for `pendidikan` in the NGO directory, then select **Include results for “education”** to see additional matches. The equivalent API query is `/api/v1/companies?q=pendidikan&include_english=true`. Both searches use the same filters. Original matches stay first and each NGO appears once before pagination.

Only [listed Malay terms](web/src/lib/malay-search.ts) offer this option. Other queries and volunteer roles keep the existing search behaviour. These are substring matches, so an additional result may not be relevant.

From `web/`, run the comparison against the bundled NGO records and test the search.

```bash
bun scripts/compare-malay-search.ts
bun test scripts/malay-search.test.ts
```

## Submitting an NGO

Anyone can submit an NGO via the website at [openngo.my/submit](https://openngo.my/submit) or via the API:

```bash
curl -X POST https://openngo.my/api/v1/submit \
  -H 'Content-Type: application/json' \
  -d '{
    "org_name": "Example NGO",
    "org_type": "NGO",
    "website": "https://example.org",
    "description": "What the organisation does.",
    "location": "Kuala Lumpur",
    "submitter_name": "Your Name",
    "submitter_email": "you@example.com"
  }'
```

Submissions are reviewed by the admin before going live. Approved listings are added to the dataset and deployed in the next data refresh.

---

## Updating the data

```bash
# 1. Re-scrape from wikiimpact.com (writes to data/openngo.db)
uv run openngo crawl

# 2. Export to JSON
uv run openngo export

# 3. Copy into the web app
cp data/export/*.json web/src/data/

# 4. (Optional) Upload new images to Vercel Blob
#    Requires BLOB_READ_WRITE_TOKEN — see web/.env.local.example
cd web && BLOB_READ_WRITE_TOKEN=... bun run upload-images && cd ..

# 5. Commit and deploy
git add web/src/data && git commit -m "chore: refresh data" && git push
```

---

## Contributing

Contributions are welcome. Here's how to help:

### Add or fix an NGO listing
The easiest way to contribute is to submit via [openngo.my/submit](https://openngo.my/submit). If you are a developer and want to add directly:
1. Open a [GitHub Issue](https://github.com/mfrashad/OpenNGO/issues) with the NGO details
2. Or open a PR editing `web/src/data/companies.json` directly

### Code contributions
1. Fork the repo and create a branch (`git checkout -b feat/my-feature`)
2. Make your changes — keep PRs focused on a single concern
3. Run `make dev` and check your changes locally
4. Open a pull request against `main`

### What's welcome
- Bug fixes and UX improvements
- New filter / search capabilities
- Additional API endpoints (discuss in an issue first)
- Scraper improvements (`src/wikiimpact/`)
- Translations / Bahasa Malaysia support
- Better MCP tools

### What to avoid
- Don't commit `.env.local`, secrets, or credentials
- Don't change data files (`web/src/data/`) in code PRs — data updates go through the scraper pipeline
- Don't add dependencies without discussion

---

## Environment variables

| Variable | Where | Purpose |
|----------|-------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | `.env.local` | API base path — default `/api/v1` |
| `NEXT_PUBLIC_BASE_URL` | `.env.local`, Vercel | Canonical URL for sitemaps/OG tags |
| `NEXT_PUBLIC_POSTHOG_KEY` | `.env.local`, Vercel | PostHog analytics key (optional) |
| `RESEND_API_KEY` | `.env.local`, Vercel | Resend key for submission email notifications |
| `ADMIN_EMAIL` | `.env.local`, Vercel | Email that receives new submission notifications |
| `BLOB_READ_WRITE_TOKEN` | `.env.local`, Vercel | Vercel Blob token — only needed for `upload-images` |

See `web/.env.local.example` for a template.

---

## Deployment

### Frontend (Vercel)
Connect the repo to Vercel, set root directory to `web`, and configure the environment variables above. The app deploys on every push to `main`.

### Scraper (Fly.io)
```bash
fly deploy   # uses fly.toml in the repo root
```
The scraper writes to a persistent SQLite volume. After a crawl, run the export pipeline and push the updated JSON files.

---

## License

- **Code** — [MIT License](LICENSE)
- **Data** — [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) — free to use with attribution, not for commercial resale

Data sourced from [wikiimpact.com](https://www.wikiimpact.com) — attribution is preserved on every record.
