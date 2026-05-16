from __future__ import annotations
import hashlib
import html as _html_module
import json
import re
from datetime import datetime, timezone
from urllib.parse import urlparse

from selectolax.parser import HTMLParser

from .models import Listing, TaxonomyTerm

SOCIAL_DOMAIN_MAP = {
    "facebook.com": "facebook",
    "instagram.com": "instagram",
    "twitter.com": "twitter",
    "x.com": "twitter",
    "youtube.com": "youtube",
    "linkedin.com": "linkedin",
    "tiktok.com": "tiktok",
    "threads.net": "threads",
}

TAXONOMY_SLUG_MAP = {
    "company-type": "company-type",
    "job-vacancy-type": "job-vacancy-type",
    "events-type": "events-type",
    "news-type": "news-type",
    "sector": "sector",
    "custom-taxonomy-location": "location",
    "category": "category",
    "job_listing_category": "job-category",
    "job-qualification": "job-qualification",
}

BODY_KIND_MAP = {
    "type-company": "company",
    "type-jobs": "job",
    "type-events": "event",
    "type-news": "news",
}

_BG_RE = re.compile(r"url\(['\"]?(https?://[^'\")\s]+)['\"]?\)")


def _strip_tags(html_str: str) -> str:
    return re.sub(r"<[^>]+>", " ", html_str or "").strip()


def _extract_slug(url: str) -> str:
    return urlparse(url).path.rstrip("/").split("/")[-1]


def _classify_kind(body_classes: str) -> str:
    for cls in body_classes.split():
        if cls in BODY_KIND_MAP:
            return BODY_KIND_MAP[cls]
    return "unknown"


def _classify_social(url: str) -> str | None:
    host = urlparse(url).netloc.lstrip("www.")
    for domain, name in SOCIAL_DOMAIN_MAP.items():
        if host.endswith(domain):
            return name
    return None


def _extract_taxonomies(tree: HTMLParser, base_url: str = "https://www.wikiimpact.com") -> list[TaxonomyTerm]:
    """Extract taxonomy terms from anchor hrefs that match known taxonomy URL patterns."""
    terms: list[TaxonomyTerm] = []
    seen: set[tuple[str, str]] = set()

    taxonomy_re = re.compile(
        r"https?://www\.wikiimpact\.com/(" + "|".join(re.escape(k) for k in TAXONOMY_SLUG_MAP) + r")/([^/?#]+)/?"
    )

    for node in tree.css("a[href]"):
        href = node.attributes.get("href", "") or ""
        m = taxonomy_re.match(href)
        if not m:
            continue
        raw_tax = m.group(1)
        term_slug = m.group(2).rstrip("/")
        taxonomy = TAXONOMY_SLUG_MAP.get(raw_tax, raw_tax)
        key = (taxonomy, term_slug)
        if key in seen:
            continue
        seen.add(key)
        label = (node.text(strip=True) or term_slug).strip()
        terms.append(TaxonomyTerm(taxonomy=taxonomy, term_slug=term_slug, term_label=label))

    return terms


def _extract_website(tree: HTMLParser) -> str | None:
    # 1. CTA button at top of page
    for node in tree.css("li a"):
        span = node.css_first("span")
        if span and span.text(strip=True).lower() == "website":
            href = node.attributes.get("href", "") or ""
            if href and href.startswith("http") and "wikiimpact.com" not in href:
                return href
    # 2. block-type-details with <h5>Website</h5> (some listings omit the CTA button)
    for block in tree.css(".block-type-details"):
        h5 = block.css_first("h5")
        if h5 and h5.text(strip=True).lower() == "website":
            a = block.css_first(".pf-body a[href]")
            if a:
                href = (a.attributes.get("href", "") or "").strip()
                if href.startswith("http") and "wikiimpact.com" not in href:
                    return href
    return None


def _extract_phone(tree: HTMLParser) -> str | None:
    # 1. tel: hyperlink
    node = tree.css_first('a[href^="tel:"]')
    if node:
        val = (node.attributes.get("href", "") or "").replace("tel:", "").strip()
        if val:
            return val
    # 2. plain text inside block-field-job_phone (most company listings use this)
    node = tree.css_first(".block-field-job_phone .pf-body")
    if node:
        text = node.text(strip=True)
        if text:
            return text
    return None


def _extract_tagline(tree: HTMLParser) -> str | None:
    node = tree.css_first(".listing-tagline-field, .profile-tagline")
    if node:
        text = node.text(strip=True)
        return text or None
    return None


def _extract_registration(tree: HTMLParser) -> str | None:
    """Look for 'Registration' or 'Company No' type fields."""
    reg_re = re.compile(r"registration|reg\s*no|company\s*no", re.IGNORECASE)
    for node in tree.css(".listing-field, .atbd_content_module__titl, dt, .field-label"):
        if reg_re.search(node.text(strip=True)):
            sib = node.next
            if sib:
                val = sib.text(strip=True) if hasattr(sib, "text") else str(sib)
                if val:
                    return val
    return None


def _extract_location_details(tree: HTMLParser) -> tuple[str | None, float | None, float | None]:
    """Extract freeform address + lat/lng from the map block's data-options JSON."""
    node = tree.css_first(".block-type-location .c27-map")
    if not node:
        return None, None, None
    raw = node.attributes.get("data-options", "") or ""
    if not raw:
        return None, None, None
    try:
        data = json.loads(_html_module.unescape(raw))
    except (ValueError, TypeError):
        return None, None, None
    locs = data.get("locations") or []
    if not locs:
        return None, None, None
    loc = locs[0]
    address = (loc.get("address") or "").strip() or None

    def _f(v: object) -> float | None:
        try:
            return float(v)  # type: ignore[arg-type]
        except (TypeError, ValueError):
            return None

    return address, _f(loc.get("marker_lat")), _f(loc.get("marker_lng"))


def _extract_logo_fallback(tree: HTMLParser) -> str | None:
    """Read logo URL from .profile-avatar inline background-image style."""
    node = tree.css_first(".profile-avatar")
    if not node:
        return None
    style = node.attributes.get("style", "") or ""
    m = _BG_RE.search(style)
    return m.group(1) if m else None


def _extract_text_block(tree: HTMLParser, field_class: str) -> str | None:
    """Read plain text from a .block-field-{field_class} .pf-body block."""
    node = tree.css_first(f".block-field-{field_class} .pf-body")
    if not node:
        return None
    text = node.text(strip=True)
    return text or None


def _extract_apply_url(tree: HTMLParser) -> str | None:
    """Find the apply / more-details URL from job listings."""
    for block in tree.css(".block-type-details"):
        h5 = block.css_first("h5")
        if h5 and h5.text(strip=True).lower() in ("more details", "apply now"):
            a = block.css_first(".pf-body a[href]")
            if a:
                href = (a.attributes.get("href", "") or "").strip()
                if href.startswith("http"):
                    return href
    return None


def _extract_socials_fallback(tree: HTMLParser) -> dict[str, str]:
    """Read social links from .block-type-social_networks when JSON-LD sameAs is absent/sparse."""
    out: dict[str, str] = {}
    block = tree.css_first(".block-type-social_networks")
    if not block:
        return out
    for a in block.css("a[href]"):
        href = a.attributes.get("href", "") or ""
        name = _classify_social(href)
        if name and name not in out:
            out[name] = href
    return out


def parse_listing(html: str, url: str, lastmod: str | None = None) -> Listing:
    """Parse a wikiimpact listing page HTML into a Listing object."""
    slug = _extract_slug(url)
    content_hash = hashlib.sha256(html.encode()).hexdigest()
    now = datetime.now(timezone.utc).isoformat()

    tree = HTMLParser(html)

    # Kind from body class
    body = tree.css_first("body")
    body_classes = (body.attributes.get("class", "") or "") if body else ""
    kind = _classify_kind(body_classes)

    name = slug
    description: str | None = None
    logo_url: str | None = None
    banner_url: str | None = None
    gallery: list[str] = []
    email: str | None = None
    socials: dict[str, str] = {}
    company_type: str | None = None
    job_vacancy_type: str | None = None

    for node in tree.css('script[type="application/ld+json"]'):
        try:
            data = json.loads(node.text())
        except (ValueError, TypeError):
            continue

        if data.get("@type") != "LocalBusiness":
            continue

        name = data.get("name", slug) or slug
        raw_desc = data.get("description", "") or ""
        description = _strip_tags(raw_desc).strip() or None
        email = data.get("email") or None

        logo_list = data.get("logo") or []
        if isinstance(logo_list, list) and logo_list:
            logo_url = logo_list[0]
        elif isinstance(logo_list, str):
            logo_url = logo_list

        for key in ("photo", "image"):
            val = data.get(key) or []
            if isinstance(val, list) and val:
                banner_url = val[0]
                break
            elif isinstance(val, str) and val:
                banner_url = val
                break

        photos = data.get("photos") or []
        if isinstance(photos, list):
            gallery = [p for p in photos if p != banner_url]

        same_as = data.get("sameAs") or []
        if isinstance(same_as, list):
            for link in same_as:
                social_name = _classify_social(link)
                if social_name and social_name not in socials:
                    socials[social_name] = link

        break  # first LocalBusiness block wins

    # Fallback: name from h1 if JSON-LD didn't have it
    if name == slug:
        h1 = tree.css_first("h1.case27-primary-text, h1.entry-title, h1")
        if h1:
            name = h1.text(strip=True) or slug

    # Logo fallback from .profile-avatar inline style
    if not logo_url:
        logo_url = _extract_logo_fallback(tree)

    # Banner fallback from .profile-cover-image inline style
    if not banner_url:
        cover_node = tree.css_first(".profile-cover, .featured-section.profile-cover-image, .lf-background")
        if cover_node:
            style = cover_node.attributes.get("style", "") or ""
            m = _BG_RE.search(style)
            if m:
                banner_url = m.group(1)

    # Socials fallback from .block-type-social_networks when JSON-LD sameAs is absent/incomplete
    if not socials:
        socials = _extract_socials_fallback(tree)
    else:
        # Merge — add any platforms found in DOM that weren't in sameAs
        for k, v in _extract_socials_fallback(tree).items():
            if k not in socials:
                socials[k] = v

    # Taxonomies from hrefs
    taxonomies = _extract_taxonomies(tree)

    for term in taxonomies:
        if term.taxonomy == "company-type" and not company_type:
            company_type = term.term_label
        if term.taxonomy == "job-vacancy-type" and not job_vacancy_type:
            job_vacancy_type = term.term_slug

    location: str | None = None
    for term in taxonomies:
        if term.taxonomy == "location":
            location = term.term_label
            break

    # Freeform address + coordinates from map block
    address, latitude, longitude = _extract_location_details(tree)

    tagline = _extract_tagline(tree)
    website = _extract_website(tree)
    phone = _extract_phone(tree)
    registration_no = _extract_registration(tree)

    # job-specific fields
    responsibilities = _extract_text_block(tree, "responsibilities")
    requirements = _extract_text_block(tree, "requirements")
    working_arrangements = _extract_text_block(tree, "working-arrangements")
    apply_url = _extract_apply_url(tree)
    has_deadline = tree.css_first(".block-type-countdown") is not None

    return Listing(
        slug=slug,
        url=url,
        kind=kind,
        name=name,
        tagline=tagline,
        description=description,
        logo_url=logo_url,
        banner_url=banner_url,
        gallery=gallery,
        location=location,
        address=address,
        latitude=latitude,
        longitude=longitude,
        email=email,
        phone=phone,
        website=website,
        socials=socials,
        company_type=company_type,
        job_vacancy_type=job_vacancy_type,
        registration_no=registration_no,
        responsibilities=responsibilities,
        requirements=requirements,
        working_arrangements=working_arrangements,
        apply_url=apply_url,
        has_deadline=has_deadline,
        taxonomies=taxonomies,
        raw_html=html,
        last_fetched_at=now,
        last_modified=lastmod,
        content_hash=content_hash,
    )
