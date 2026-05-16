# Open NGO Directory

An open, crowdsourced directory of Malaysian NGOs and volunteer opportunities. Free to search, free to build on.

![Open NGO Directory](web/public/og.png)

**[openngo.my](https://openngo.my)** — 190+ NGOs · 730+ volunteer roles · Public REST API · MCP support

---

## Stack

- **Frontend** — Next.js 15 (App Router), Tailwind CSS, deployed on Vercel
- **Data** — Scraped from [wikiimpact.com](https://www.wikiimpact.com), bundled as JSON
- **API** — Next.js Route Handlers (`/api/v1/*`), no separate backend needed
- **Analytics** — PostHog

## API

Base URL: `https://openngo.my/api/v1` · OpenAPI spec: `https://openngo.my/api/openapi.json`

| Endpoint | Description |
|----------|-------------|
| `GET /companies` | List NGOs — params: `q`, `location`, `type`, `category`, `limit`, `offset` |
| `GET /jobs` | List volunteer roles — params: `q`, `location`, `category`, `limit`, `offset` |
| `GET /listings/{slug}` | Single NGO or role |
| `GET /taxonomies/{taxonomy}` | Filter terms — `location`, `category`, `company-type`, `job-qualification`, `job-vacancy-type` |

All responses are enveloped: `{ "data": [...], "meta": { "total", "limit", "offset" } }` for collections, `{ "data": {...} }` for single resources. Errors return `{ "error": { "code", "message" } }`.

```bash
# Search education NGOs in KL
curl 'https://openngo.my/api/v1/companies?location=kuala-lumpur&category=education'

# Filter by organisation type
curl 'https://openngo.my/api/v1/companies?type=ngo'

# Single listing
curl 'https://openngo.my/api/v1/listings/teach-for-malaysia'
```

## Local development

```bash
make dev
# Frontend → http://localhost:3010
# API routes served by Next.js (no separate backend needed)
```

## Updating the data

```bash
# Re-scrape from wikiimpact.com (downloads images to data/images/)
uv run openngo crawl

# Export to JSON
uv run openngo export

# Copy into the web app
cp data/export/*.json web/src/data/

# Upload new images to Vercel Blob and rewrite logo_url / banner_url in JSON
# Requires BLOB_READ_WRITE_TOKEN (from Vercel Dashboard → Storage → Blob → Settings)
cd web && BLOB_READ_WRITE_TOKEN=... bun run upload-images && cd ..

# Commit and deploy
git add web/src/data && git commit -m "refresh data" && git push
```

## Environment variables

| Variable | Where | Purpose |
|----------|-------|---------|
| `BLOB_READ_WRITE_TOKEN` | `.env.local`, Vercel project settings | Vercel Blob upload token — only needed when running `upload-images` |
| `NEXT_PUBLIC_BASE_URL` | Vercel project settings | Canonical URL for sitemaps/OG tags |

## Data source

All data sourced from [wikiimpact.com](https://www.wikiimpact.com) under attribution. Images are self-hosted on Vercel Blob. Attribution is preserved on every record.
