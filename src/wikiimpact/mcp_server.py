from __future__ import annotations

from fastmcp import FastMCP

from .db import connect, fetch_listing, fetch_listings, fetch_taxonomy_terms

mcp = FastMCP("Open NGO Directory")


@mcp.tool
def search_ngos(
    q: str | None = None,
    location: str | None = None,
    sector: str | None = None,
    kind: str = "company",
    limit: int = 20,
) -> list[dict]:
    """Search the open NGO directory by keyword, location, or sector.

    Args:
        q: Keyword search against name and description.
        location: Location slug (e.g. "kuala-lumpur").
        sector: Sector slug (e.g. "education").
        kind: "company" (default) or "job".
        limit: Max results to return (default 20).
    """
    conn = connect(read_only=True)
    try:
        return fetch_listings(
            conn,
            kind=kind,
            q=q,
            location=location,
            sector=sector,
            limit=min(limit, 50),
        )
    finally:
        conn.close()


@mcp.tool
def get_ngo(slug: str) -> dict | None:
    """Get full details for a single NGO or job listing by slug.

    Args:
        slug: The URL slug, e.g. "teach-for-malaysia".
    """
    conn = connect(read_only=True)
    try:
        return fetch_listing(conn, slug)
    finally:
        conn.close()


@mcp.tool
def list_taxonomy(taxonomy: str) -> list[dict]:
    """List available filter values for a given taxonomy.

    Valid taxonomy names: location, sector, company-type, job-vacancy-type,
    category, job-category, events-type.

    Args:
        taxonomy: The taxonomy name.
    """
    conn = connect(read_only=True)
    try:
        return fetch_taxonomy_terms(conn, taxonomy)
    finally:
        conn.close()


if __name__ == "__main__":
    mcp.run()
