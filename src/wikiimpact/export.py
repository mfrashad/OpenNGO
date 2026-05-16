from __future__ import annotations
import json
import sys
from pathlib import Path

from .db import connect, fetch_listings, count_listings

EXPORT_DIR = Path(__file__).parent.parent.parent / "data" / "export"


def export_all() -> None:
    EXPORT_DIR.mkdir(parents=True, exist_ok=True)
    conn = connect()

    stats = count_listings(conn)
    print(f"Exporting {stats['total']} listings...", file=sys.stderr)

    # All listings
    all_listings = fetch_listings(conn, limit=100_000)
    _write(EXPORT_DIR / "listings.json", all_listings)

    PLURAL = {"company": "companies", "job": "jobs", "event": "events", "news": "news", "unknown": "unknown"}
    for kind, plural in PLURAL.items():
        rows = fetch_listings(conn, kind=kind, limit=100_000)
        if rows:
            _write(EXPORT_DIR / f"{plural}.json", rows)
            print(f"  {kind}: {len(rows)}", file=sys.stderr)

    conn.close()
    print("Export complete.", file=sys.stderr)


def _write(path: Path, data: list[dict]) -> None:
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"  Wrote {path} ({len(data)} records)", file=sys.stderr)
