from __future__ import annotations
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from .db import (
    connect,
    count_listings,
    fetch_listing,
    fetch_listings,
    fetch_taxonomy_terms,
    DB_PATH,
)


def get_db():
    conn = connect(DB_PATH, read_only=False)
    try:
        yield conn
    finally:
        conn.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(
    title="Open NGO Directory API",
    description="Read-only public API for Malaysian NGOs, volunteer roles, and social impact listings. Data sourced from wikiimpact.com.",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

Conn = Annotated[object, Depends(get_db)]


@app.get("/v1/health")
def health(conn: Conn):
    return count_listings(conn)


@app.get("/v1/listings")
def list_listings(
    conn: Conn,
    kind: str | None = None,
    location: str | None = None,
    sector: str | None = None,
    q: str | None = Query(default=None, description="Search name or description"),
    limit: int = Query(default=50, le=200),
    offset: int = 0,
):
    return fetch_listings(conn, kind=kind, location=location, sector=sector, q=q, limit=limit, offset=offset)


@app.get("/v1/listings/{slug}")
def get_listing(slug: str, conn: Conn):
    listing = fetch_listing(conn, slug)
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    return listing


@app.get("/v1/companies")
def list_companies(
    conn: Conn,
    location: str | None = None,
    sector: str | None = None,
    category: str | None = None,
    q: str | None = None,
    limit: int = Query(default=50, le=200),
    offset: int = 0,
):
    return fetch_listings(conn, kind="company", location=location, sector=sector, category=category, q=q, limit=limit, offset=offset)


@app.get("/v1/events")
def list_events(
    conn: Conn,
    location: str | None = None,
    sector: str | None = None,
    q: str | None = None,
    limit: int = Query(default=50, le=200),
    offset: int = 0,
):
    return fetch_listings(conn, kind="event", location=location, sector=sector, q=q, limit=limit, offset=offset)


@app.get("/v1/jobs")
def list_jobs(
    conn: Conn,
    location: str | None = None,
    sector: str | None = None,
    category: str | None = None,
    vacancy_type: str | None = None,
    q: str | None = None,
    limit: int = Query(default=50, le=200),
    offset: int = 0,
):
    rows = fetch_listings(conn, kind="job", location=location, sector=sector, category=category, q=q, limit=limit, offset=offset)
    if vacancy_type:
        rows = [r for r in rows if (r.get("job_vacancy_type") or "").lower() == vacancy_type.lower()]
    return rows


@app.get("/v1/news")
def list_news(
    conn: Conn,
    location: str | None = None,
    sector: str | None = None,
    q: str | None = None,
    limit: int = Query(default=50, le=200),
    offset: int = 0,
):
    return fetch_listings(conn, kind="news", location=location, sector=sector, q=q, limit=limit, offset=offset)


@app.get("/v1/taxonomies/{taxonomy}")
def list_taxonomy_terms(taxonomy: str, conn: Conn):
    valid = {"company-type", "job-vacancy-type", "events-type", "news-type", "sector", "location", "category", "job-category"}
    if taxonomy not in valid:
        raise HTTPException(status_code=400, detail=f"Unknown taxonomy. Valid: {sorted(valid)}")
    return fetch_taxonomy_terms(conn, taxonomy)
