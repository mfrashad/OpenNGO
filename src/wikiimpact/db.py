from __future__ import annotations
import json
import sqlite3
from pathlib import Path
from typing import Generator

from .models import Listing, TaxonomyTerm

DB_PATH = Path(__file__).parent.parent.parent / "data" / "openngo.db"

DDL = """
CREATE TABLE IF NOT EXISTS listings (
    id              INTEGER PRIMARY KEY,
    slug            TEXT UNIQUE NOT NULL,
    url             TEXT UNIQUE NOT NULL,
    kind            TEXT NOT NULL,
    name            TEXT NOT NULL,
    tagline         TEXT,
    description     TEXT,
    logo_url        TEXT,
    banner_url      TEXT,
    gallery         TEXT,
    location        TEXT,
    address         TEXT,
    latitude        REAL,
    longitude       REAL,
    email           TEXT,
    phone           TEXT,
    website         TEXT,
    socials         TEXT,
    company_type    TEXT,
    job_vacancy_type TEXT,
    event_date      TEXT,
    registration_no TEXT,
    logo_path       TEXT,
    banner_path     TEXT,
    responsibilities TEXT,
    requirements    TEXT,
    working_arrangements TEXT,
    apply_url       TEXT,
    has_deadline    INTEGER DEFAULT 0,
    raw_html        TEXT,
    last_fetched_at TEXT NOT NULL,
    last_modified   TEXT,
    content_hash    TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_listings_kind     ON listings(kind);
CREATE INDEX IF NOT EXISTS idx_listings_location ON listings(location);

CREATE TABLE IF NOT EXISTS taxonomies (
    listing_id  INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    taxonomy    TEXT NOT NULL,
    term_slug   TEXT NOT NULL,
    term_label  TEXT NOT NULL,
    PRIMARY KEY (listing_id, taxonomy, term_slug)
);
CREATE INDEX IF NOT EXISTS idx_tax_term ON taxonomies(taxonomy, term_slug);
"""

# Columns added after the initial schema — applied via ALTER TABLE if missing
_NEW_COLUMNS: list[tuple[str, str]] = [
    ("address",             "TEXT"),
    ("latitude",            "REAL"),
    ("longitude",           "REAL"),
    ("logo_path",           "TEXT"),
    ("banner_path",         "TEXT"),
    ("responsibilities",    "TEXT"),
    ("requirements",        "TEXT"),
    ("working_arrangements","TEXT"),
    ("apply_url",           "TEXT"),
    ("has_deadline",        "INTEGER DEFAULT 0"),
]


def connect(path: Path = DB_PATH, read_only: bool = False) -> sqlite3.Connection:
    path.parent.mkdir(parents=True, exist_ok=True)
    uri = path.as_uri() + ("?mode=ro" if read_only else "")
    conn = sqlite3.connect(uri, uri=read_only, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def init_db(conn: sqlite3.Connection) -> None:
    conn.executescript(DDL)
    _migrate(conn)
    conn.commit()


def _migrate(conn: sqlite3.Connection) -> None:
    """Add any columns that don't exist yet (idempotent)."""
    existing = {row[1] for row in conn.execute("PRAGMA table_info(listings)").fetchall()}
    for col, col_type in _NEW_COLUMNS:
        if col not in existing:
            conn.execute(f"ALTER TABLE listings ADD COLUMN {col} {col_type}")


def get_content_hash(conn: sqlite3.Connection, slug: str) -> str | None:
    row = conn.execute(
        "SELECT content_hash FROM listings WHERE slug = ?", (slug,)
    ).fetchone()
    return row["content_hash"] if row else None


def upsert_listing(conn: sqlite3.Connection, listing: Listing) -> int:
    conn.execute(
        """
        INSERT INTO listings
            (slug, url, kind, name, tagline, description, logo_url, banner_url,
             gallery, location, address, latitude, longitude,
             email, phone, website, socials, company_type,
             job_vacancy_type, event_date, registration_no,
             logo_path, banner_path,
             responsibilities, requirements, working_arrangements, apply_url, has_deadline,
             raw_html, last_fetched_at, last_modified, content_hash)
        VALUES
            (:slug, :url, :kind, :name, :tagline, :description, :logo_url, :banner_url,
             :gallery, :location, :address, :latitude, :longitude,
             :email, :phone, :website, :socials, :company_type,
             :job_vacancy_type, :event_date, :registration_no,
             :logo_path, :banner_path,
             :responsibilities, :requirements, :working_arrangements, :apply_url, :has_deadline,
             :raw_html, :last_fetched_at, :last_modified, :content_hash)
        ON CONFLICT(slug) DO UPDATE SET
            url=excluded.url, kind=excluded.kind, name=excluded.name,
            tagline=excluded.tagline, description=excluded.description,
            logo_url=excluded.logo_url, banner_url=excluded.banner_url,
            gallery=excluded.gallery, location=excluded.location,
            address=excluded.address, latitude=excluded.latitude, longitude=excluded.longitude,
            email=excluded.email, phone=excluded.phone, website=excluded.website,
            socials=excluded.socials, company_type=excluded.company_type,
            job_vacancy_type=excluded.job_vacancy_type, event_date=excluded.event_date,
            registration_no=excluded.registration_no,
            logo_path=excluded.logo_path, banner_path=excluded.banner_path,
            responsibilities=excluded.responsibilities, requirements=excluded.requirements,
            working_arrangements=excluded.working_arrangements, apply_url=excluded.apply_url,
            has_deadline=excluded.has_deadline,
            raw_html=excluded.raw_html,
            last_fetched_at=excluded.last_fetched_at, last_modified=excluded.last_modified,
            content_hash=excluded.content_hash
        """,
        {
            "slug": listing.slug,
            "url": listing.url,
            "kind": listing.kind,
            "name": listing.name,
            "tagline": listing.tagline,
            "description": listing.description,
            "logo_url": listing.logo_url,
            "banner_url": listing.banner_url,
            "gallery": json.dumps(listing.gallery),
            "location": listing.location,
            "address": listing.address,
            "latitude": listing.latitude,
            "longitude": listing.longitude,
            "email": listing.email,
            "phone": listing.phone,
            "website": listing.website,
            "socials": json.dumps(listing.socials),
            "company_type": listing.company_type,
            "job_vacancy_type": listing.job_vacancy_type,
            "event_date": listing.event_date,
            "registration_no": listing.registration_no,
            "logo_path": listing.logo_path,
            "banner_path": listing.banner_path,
            "responsibilities": listing.responsibilities,
            "requirements": listing.requirements,
            "working_arrangements": listing.working_arrangements,
            "apply_url": listing.apply_url,
            "has_deadline": int(listing.has_deadline),
            "raw_html": listing.raw_html,
            "last_fetched_at": listing.last_fetched_at,
            "last_modified": listing.last_modified,
            "content_hash": listing.content_hash,
        },
    )
    row = conn.execute("SELECT id FROM listings WHERE slug = ?", (listing.slug,)).fetchone()
    listing_id: int = row["id"]

    conn.execute("DELETE FROM taxonomies WHERE listing_id = ?", (listing_id,))
    conn.executemany(
        "INSERT OR REPLACE INTO taxonomies (listing_id, taxonomy, term_slug, term_label) VALUES (?,?,?,?)",
        [
            (listing_id, t.taxonomy, t.term_slug, t.term_label)
            for t in listing.taxonomies
        ],
    )
    conn.commit()
    return listing_id


def row_to_listing(row: sqlite3.Row, taxonomies: list[sqlite3.Row]) -> dict:
    d = dict(row)
    d.pop("id", None)
    d.pop("raw_html", None)
    d["gallery"] = json.loads(d["gallery"] or "[]")
    d["socials"] = json.loads(d["socials"] or "{}")
    d["has_deadline"] = bool(d.get("has_deadline", 0))
    d["taxonomies"] = [
        {"taxonomy": t["taxonomy"], "term_slug": t["term_slug"], "term_label": t["term_label"]}
        for t in taxonomies
    ]
    return d


def fetch_listing(conn: sqlite3.Connection, slug: str) -> dict | None:
    row = conn.execute("SELECT * FROM listings WHERE slug = ?", (slug,)).fetchone()
    if not row:
        return None
    taxes = conn.execute(
        "SELECT taxonomy, term_slug, term_label FROM taxonomies WHERE listing_id = ?",
        (row["id"],),
    ).fetchall()
    return row_to_listing(row, taxes)


def fetch_listings(
    conn: sqlite3.Connection,
    *,
    kind: str | None = None,
    location: str | None = None,
    sector: str | None = None,
    category: str | None = None,
    q: str | None = None,
    limit: int = 50,
    offset: int = 0,
) -> list[dict]:
    where: list[str] = []
    params: list = []

    if kind:
        where.append("l.kind = ?")
        params.append(kind)
    if location:
        where.append("lower(l.location) = lower(?)")
        params.append(location)
    if sector:
        where.append(
            "EXISTS (SELECT 1 FROM taxonomies t WHERE t.listing_id=l.id AND t.taxonomy='sector' AND lower(t.term_slug)=lower(?))"
        )
        params.append(sector)
    if category:
        where.append(
            "EXISTS (SELECT 1 FROM taxonomies t WHERE t.listing_id=l.id AND t.taxonomy='category' AND lower(t.term_slug)=lower(?))"
        )
        params.append(category)
    if q:
        where.append("(l.name LIKE ? OR l.description LIKE ?)")
        params += [f"%{q}%", f"%{q}%"]

    where_sql = ("WHERE " + " AND ".join(where)) if where else ""
    rows = conn.execute(
        f"SELECT * FROM listings l {where_sql} ORDER BY l.id LIMIT ? OFFSET ?",
        params + [limit, offset],
    ).fetchall()

    result = []
    for row in rows:
        taxes = conn.execute(
            "SELECT taxonomy, term_slug, term_label FROM taxonomies WHERE listing_id = ?",
            (row["id"],),
        ).fetchall()
        result.append(row_to_listing(row, taxes))
    return result


def fetch_taxonomy_terms(conn: sqlite3.Connection, taxonomy: str) -> list[dict]:
    rows = conn.execute(
        "SELECT DISTINCT term_slug, term_label FROM taxonomies WHERE taxonomy = ? ORDER BY term_label",
        (taxonomy,),
    ).fetchall()
    return [dict(r) for r in rows]


def count_listings(conn: sqlite3.Connection) -> dict:
    total = conn.execute("SELECT COUNT(*) FROM listings").fetchone()[0]
    last = conn.execute(
        "SELECT MAX(last_fetched_at) FROM listings"
    ).fetchone()[0]
    by_kind = conn.execute(
        "SELECT kind, COUNT(*) as n FROM listings GROUP BY kind"
    ).fetchall()
    return {
        "total": total,
        "last_crawled_at": last,
        "by_kind": {r["kind"]: r["n"] for r in by_kind},
    }
