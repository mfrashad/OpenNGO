from __future__ import annotations
import asyncio
import sys

import click


@click.group()
def main():
    """WikiImpact scraper + API CLI."""


@main.command()
@click.option("--max", "max_items", default=None, type=int, help="Crawl at most N listings (smoke test).")
@click.option("--reparse", is_flag=True, help="Re-parse stored HTML without fetching.")
@click.option("--include-jobs", "include_jobs", is_flag=True, help="Also crawl job/volunteer listings (default: companies only).")
@click.option("--all-kinds", "all_kinds", is_flag=True, help="Include all kinds: companies, jobs, events, news.")
@click.option("--download-images", "download_images", is_flag=True, help="Download logo + cover images to data/images/{slug}/.")
@click.option("--force-images", "force_images", is_flag=True, help="Re-download images even if already on disk.")
def crawl(max_items: int | None, reparse: bool, include_jobs: bool, all_kinds: bool, download_images: bool, force_images: bool):
    """Crawl wikiimpact.com listings and store in SQLite."""
    from .crawl import crawl as _crawl
    if all_kinds:
        allowed_kinds = None  # no filter
    elif include_jobs:
        allowed_kinds = {"company", "job"}
    else:
        allowed_kinds = {"company"}
    asyncio.run(_crawl(
        max_items=max_items,
        reparse=reparse,
        allowed_kinds=allowed_kinds,
        download_images=download_images,
        force_images=force_images,
    ))


@main.command()
def export():
    """Export SQLite data to JSON files under data/export/."""
    from .export import export_all
    export_all()


@main.command()
@click.option("--port", default=8000, type=int)
@click.option("--host", default="0.0.0.0")
@click.option("--reload", is_flag=True)
def serve(port: int, host: str, reload: bool):
    """Start the FastAPI public API server."""
    import uvicorn
    uvicorn.run("wikiimpact.api:app", host=host, port=port, reload=reload)


@main.command()
def mcp():
    """Start the MCP server (stdio transport — use with Claude Desktop)."""
    from .mcp_server import mcp as _mcp
    _mcp.run()
