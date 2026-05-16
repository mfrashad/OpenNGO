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

Base URL: `https://openngo.my/api/v1`

| Endpoint | Description |
|----------|-------------|
| `GET /companies` | List NGOs — params: `q`, `location`, `sector`, `category`, `limit`, `offset` |
| `GET /jobs` | List volunteer roles — same params |
| `GET /listings/{slug}` | Single NGO or role |
| `GET /taxonomies/{taxonomy}` | Filter terms — `location`, `sector`, `category`, `company-type` |

```bash
# Search education NGOs in KL
curl 'https://openngo.my/api/v1/companies?location=kuala-lumpur&category=education'

# All volunteer roles
curl 'https://openngo.my/api/v1/jobs?limit=10'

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
# Re-scrape from wikiimpact.com
uv run openngo crawl

# Export to JSON
uv run openngo export

# Copy into the web app and deploy
cp data/export/*.json web/src/data/
git add web/src/data && git commit -m "refresh data" && git push
```

## Data source

All data sourced from [wikiimpact.com](https://www.wikiimpact.com) under attribution. Image URLs point to `wikiimpact.com/wp-content/uploads/`. Attribution is preserved on every record.
