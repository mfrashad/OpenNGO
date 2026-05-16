from __future__ import annotations
import sys
from pathlib import Path
from urllib.parse import urlparse

import httpx

from .http import _get_semaphore

IMAGES_DIR = Path(__file__).parent.parent.parent / "data" / "images"

_KNOWN_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"}


def _ext_from_url(url: str) -> str:
    path = urlparse(url).path
    suffix = Path(path).suffix.lower()
    return suffix if suffix in _KNOWN_EXTS else ".bin"


async def download_image(
    client: httpx.AsyncClient,
    url: str,
    slug: str,
    role: str,  # "logo" or "cover"
    force: bool = False,
) -> str | None:
    """Download an image and save it to data/images/{slug}/{role}{ext}.

    Returns the relative path string (e.g. "images/my-org/logo.png") or None on failure.
    """
    if not url:
        return None

    ext = _ext_from_url(url)
    dest_dir = IMAGES_DIR / slug
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest = dest_dir / f"{role}{ext}"

    if dest.exists() and not force:
        return str(dest.relative_to(IMAGES_DIR.parent))

    sem = _get_semaphore()
    try:
        async with sem:
            resp = await client.get(url, follow_redirects=True)
            resp.raise_for_status()
            dest.write_bytes(resp.content)
        return str(dest.relative_to(IMAGES_DIR.parent))
    except Exception as exc:
        print(f"  [IMAGE ERROR] {slug}/{role}: {exc}", file=sys.stderr)
        return None
