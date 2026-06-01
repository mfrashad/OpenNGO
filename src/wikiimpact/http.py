from __future__ import annotations
import asyncio
from contextlib import asynccontextmanager

import httpx
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception

CONCURRENCY = 8
TIMEOUT = 30.0
USER_AGENT = "WikiImpactMirror/0.1 (public data mirror; github.com/openngo-my/openngo)"

_semaphore: asyncio.Semaphore | None = None


def _get_semaphore() -> asyncio.Semaphore:
    global _semaphore
    if _semaphore is None:
        _semaphore = asyncio.Semaphore(CONCURRENCY)
    return _semaphore


def _is_retryable(exc: BaseException) -> bool:
    if isinstance(exc, httpx.HTTPStatusError):
        return exc.response.status_code >= 500
    return isinstance(exc, (httpx.TimeoutException, httpx.ConnectError))


def make_client() -> httpx.AsyncClient:
    return httpx.AsyncClient(
        http2=True,
        timeout=httpx.Timeout(TIMEOUT),
        headers={"User-Agent": USER_AGENT},
        follow_redirects=True,
        limits=httpx.Limits(max_connections=20, max_keepalive_connections=10),
    )


@retry(
    retry=retry_if_exception(_is_retryable),
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=10),
    reraise=True,
)
async def fetch(client: httpx.AsyncClient, url: str) -> str:
    sem = _get_semaphore()
    async with sem:
        resp = await client.get(url)
        resp.raise_for_status()
        return resp.text


@asynccontextmanager
async def http_session():
    async with make_client() as client:
        yield client
