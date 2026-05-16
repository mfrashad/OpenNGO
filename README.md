# WikiImpact Public API

Scraper + read-only public API for Malaysian NGOs, changemakers, events, jobs, and news — sourced from [wikiimpact.com](https://www.wikiimpact.com).

## Quick start

```bash
# Install uv (if not already installed)
brew install uv   # or: curl -LsSf https://astral.sh/uv/install.sh | sh

# Install dependencies
uv sync

# Smoke test: crawl 10 listings
uv run wikiimpact crawl --max 10

# Full crawl (~1,482 listings, ~3 min)
uv run wikiimpact crawl

# Export to JSON files under data/export/
uv run wikiimpact export

# Start the API server
uv run wikiimpact serve
# → http://localhost:8000/docs  (OpenAPI UI)
```

## CLI reference

```
wikiimpact crawl                  Full crawl from sitemaps
wikiimpact crawl --max 50         Crawl first N listings (smoke test)
wikiimpact crawl --reparse        Re-parse stored HTML without HTTP requests
wikiimpact export                 Regenerate JSON dump from SQLite
wikiimpact serve                  Start FastAPI on port 8000
wikiimpact serve --port 9000      Custom port
wikiimpact serve --reload         Auto-reload on code changes
```

## API endpoints

Base URL: `http://localhost:8000`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/v1/health` | Stats: total count, last crawled, breakdown by kind |
| GET | `/v1/listings` | All listings with filters |
| GET | `/v1/listings/{slug}` | Single listing |
| GET | `/v1/companies` | NGOs/changemakers only |
| GET | `/v1/events` | Events only |
| GET | `/v1/jobs` | Job listings only |
| GET | `/v1/news` | News only |
| GET | `/v1/taxonomies/{taxonomy}` | Available filter terms |
| GET | `/docs` | OpenAPI interactive docs |

### Query parameters (listings endpoints)

| Param | Example | Description |
|-------|---------|-------------|
| `kind` | `company` | Filter by type: company, job, event, news |
| `location` | `kuala-lumpur` | Filter by location slug |
| `sector` | `education` | Filter by sector taxonomy slug |
| `q` | `teach` | Full-text search on name + description |
| `limit` | `50` | Results per page (max 200) |
| `offset` | `100` | Pagination offset |

### Taxonomy names for `/v1/taxonomies/{taxonomy}`

`company-type`, `job-vacancy-type`, `events-type`, `news-type`, `sector`, `location`, `category`, `job-category`

### Example responses

```bash
# Malaysian NGO directory — first page
curl 'http://localhost:8000/v1/companies?limit=5'

# Education NGOs in Kuala Lumpur
curl 'http://localhost:8000/v1/companies?location=kuala-lumpur&sector=education'

# Full-time jobs
curl 'http://localhost:8000/v1/jobs?vacancy_type=full-time'

# Search
curl 'http://localhost:8000/v1/listings?q=environment&kind=company'

# Available locations
curl 'http://localhost:8000/v1/taxonomies/location'
```

## Data model

Each listing contains:

```json
{
  "slug": "teach-for-malaysia",
  "url": "https://www.wikiimpact.com/listing/teach-for-malaysia/",
  "kind": "company",
  "name": "Teach For Malaysia",
  "tagline": "CHANGEMAKERS START HERE",
  "description": "Teach For Malaysia is an education movement...",
  "logo_url": "https://www.wikiimpact.com/wp-content/uploads/...",
  "banner_url": "https://www.wikiimpact.com/wp-content/uploads/...",
  "gallery": ["https://...", "https://..."],
  "location": "Kuala Lumpur",
  "email": "getinvolved@teachformalaysia.org",
  "phone": null,
  "website": "https://teachformalaysia.org/",
  "socials": {
    "facebook": "https://www.facebook.com/TeachForMalaysia/",
    "instagram": "https://www.instagram.com/teachformsia/",
    "twitter": "https://twitter.com/TeachForMsia",
    "youtube": "https://www.youtube.com/user/TeachForMalaysia",
    "linkedin": "https://www.linkedin.com/company/teachformalaysia/"
  },
  "company_type": "Civil Society Organisations (CSO)",
  "job_vacancy_type": null,
  "event_date": null,
  "registration_no": null,
  "last_fetched_at": "2026-05-06T01:00:00+00:00",
  "last_modified": "2022-09-30T02:54:35+00:00",
  "taxonomies": [
    { "taxonomy": "company-type", "term_slug": "cso", "term_label": "Civil Society Organisations (CSO)" },
    { "taxonomy": "location", "term_slug": "kuala-lumpur", "term_label": "Kuala Lumpur" },
    { "taxonomy": "category", "term_slug": "education", "term_label": "Education" }
  ]
}
```

## Static JSON export

After `wikiimpact export`, the `data/export/` directory contains:

- `listings.json` — all listings
- `companies.json` — NGOs/changemakers
- `events.json` — events
- `jobs.json` — job listings
- `news.json` — news

These can be hosted on GitHub Pages, S3, or any CDN for zero-infrastructure serving.

## Re-crawling

The scraper stores raw HTML per listing. When you update the parser, you can re-parse without hitting the network:

```bash
uv run wikiimpact crawl --reparse
```

## Data source

All data sourced from [wikiimpact.com](https://www.wikiimpact.com). Image URLs point directly to `wikiimpact.com/wp-content/uploads/`. This project is a public data mirror for the Malaysian impact ecosystem.
