from __future__ import annotations
import re
from typing import AsyncIterator

import httpx

from .http import fetch

SITEMAP_INDEX = "https://www.wikiimpact.com/sitemap_index.xml"
JOB_SITEMAP_PATTERN = re.compile(r"job_listing-sitemap\d*\.xml")


def _extract_locs(xml: str) -> list[tuple[str, str | None]]:
    """Return (url, lastmod) pairs from a sitemap XML string."""
    urls = re.findall(r"<loc>(.*?)</loc>", xml, re.DOTALL)
    lastmods = re.findall(r"<lastmod>(.*?)</lastmod>", xml, re.DOTALL)
    pairs = []
    for i, url in enumerate(urls):
        lastmod = lastmods[i].strip() if i < len(lastmods) else None
        pairs.append((url.strip(), lastmod))
    return pairs


async def discover_listing_urls(
    client: httpx.AsyncClient,
) -> AsyncIterator[tuple[str, str | None]]:
    """Yield (listing_url, lastmod) for every job_listing sitemap entry."""
    index_xml = await fetch(client, SITEMAP_INDEX)
    sitemap_urls = [url for url, _ in _extract_locs(index_xml)]

    job_sitemaps = [u for u in sitemap_urls if JOB_SITEMAP_PATTERN.search(u)]
    for sitemap_url in job_sitemaps:
        xml = await fetch(client, sitemap_url)
        for url, lastmod in _extract_locs(xml):
            if "/listing/" in url:
                yield url, lastmod


async def collect_listing_urls(
    client: httpx.AsyncClient,
    max_items: int | None = None,
) -> list[tuple[str, str | None]]:
    results: list[tuple[str, str | None]] = []
    async for item in discover_listing_urls(client):
        results.append(item)
        if max_items and len(results) >= max_items:
            break
    return results
