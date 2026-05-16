from __future__ import annotations
import asyncio
import sys
from collections import Counter

from tqdm.asyncio import tqdm

from .db import connect, init_db, upsert_listing
from .discover import collect_listing_urls
from .http import http_session, fetch
from .parse import parse_listing


async def crawl(
    max_items: int | None = None,
    reparse: bool = False,
    allowed_kinds: set[str] | None = {"company"},
    download_images: bool = False,
    force_images: bool = False,
) -> None:
    conn = connect()
    init_db(conn)

    if reparse:
        await _reparse(conn, allowed_kinds=allowed_kinds, download_images=download_images, force_images=force_images)
        return

    async with http_session() as client:
        print("Discovering listing URLs from sitemaps...", file=sys.stderr)
        urls = await collect_listing_urls(client, max_items=max_items)
        print(f"Found {len(urls)} listings to crawl.", file=sys.stderr)
        if allowed_kinds is not None:
            print(f"  (filtering to: {', '.join(sorted(allowed_kinds))})", file=sys.stderr)

        stats: Counter[str] = Counter()

        async def process(url: str, lastmod: str | None) -> None:
            try:
                html = await fetch(client, url)
            except Exception as exc:
                print(f"  [HTTP ERROR] {url}: {exc}", file=sys.stderr)
                stats["http_error"] += 1
                return

            try:
                listing = parse_listing(html, url, lastmod)
            except Exception as exc:
                print(f"  [PARSE ERROR] {url}: {exc}", file=sys.stderr)
                stats["parse_error"] += 1
                return

            if allowed_kinds is not None and listing.kind not in allowed_kinds:
                stats["skipped"] += 1
                return

            if download_images:
                from .images import download_image
                listing.logo_path = await download_image(
                    client, listing.logo_url or "", listing.slug, "logo", force=force_images
                )
                listing.banner_path = await download_image(
                    client, listing.banner_url or "", listing.slug, "cover", force=force_images
                )

            try:
                upsert_listing(conn, listing)
                stats[listing.kind] += 1
            except Exception as exc:
                print(f"  [DB ERROR] {url}: {exc}", file=sys.stderr)
                stats["db_error"] += 1

        tasks = [process(url, lastmod) for url, lastmod in urls]
        for coro in tqdm.as_completed(tasks, total=len(tasks), desc="Crawling"):
            await coro

    conn.close()
    print("\nCrawl complete.", file=sys.stderr)
    for kind, count in sorted(stats.items()):
        print(f"  {kind}: {count}", file=sys.stderr)


async def _reparse(
    conn,
    allowed_kinds: set[str] | None = {"company"},
    download_images: bool = False,
    force_images: bool = False,
) -> None:
    """Re-parse all listings from stored raw_html — no HTTP requests."""
    rows = conn.execute(
        "SELECT id, slug, url, raw_html, last_modified FROM listings WHERE raw_html IS NOT NULL"
    ).fetchall()
    print(f"Re-parsing {len(rows)} listings from stored HTML...", file=sys.stderr)
    stats: Counter[str] = Counter()

    for row in rows:
        try:
            listing = parse_listing(row["raw_html"], row["url"], row["last_modified"])

            if allowed_kinds is not None and listing.kind not in allowed_kinds:
                stats["skipped"] += 1
                continue

            if download_images:
                from .http import make_client
                listing.logo_path = listing.logo_path  # preserve existing paths
                listing.banner_path = listing.banner_path

            upsert_listing(conn, listing)
            stats[listing.kind] += 1
        except Exception as exc:
            print(f"  [REPARSE ERROR] {row['slug']}: {exc}", file=sys.stderr)
            stats["error"] += 1

    conn.close()
    print("Re-parse complete.", file=sys.stderr)
    for kind, count in sorted(stats.items()):
        print(f"  {kind}: {count}", file=sys.stderr)
