from __future__ import annotations
from typing import Any
from pydantic import BaseModel, Field


class TaxonomyTerm(BaseModel):
    taxonomy: str
    term_slug: str
    term_label: str


class Listing(BaseModel):
    slug: str
    url: str
    kind: str = "unknown"  # company | job | event | news | unknown

    name: str
    tagline: str | None = None
    description: str | None = None

    logo_url: str | None = None
    banner_url: str | None = None
    gallery: list[str] = Field(default_factory=list)

    location: str | None = None
    email: str | None = None
    phone: str | None = None
    website: str | None = None
    socials: dict[str, str] = Field(default_factory=dict)

    address: str | None = None
    latitude: float | None = None
    longitude: float | None = None

    company_type: str | None = None
    job_vacancy_type: str | None = None
    event_date: str | None = None
    registration_no: str | None = None

    # job-specific
    responsibilities: str | None = None
    requirements: str | None = None
    working_arrangements: str | None = None
    apply_url: str | None = None
    has_deadline: bool = False

    logo_path: str | None = None    # local path under data/images/, set when --download-images
    banner_path: str | None = None

    taxonomies: list[TaxonomyTerm] = Field(default_factory=list)

    raw_html: str | None = None
    last_fetched_at: str = ""
    last_modified: str | None = None
    content_hash: str = ""


class ListingPublic(BaseModel):
    """API response shape — excludes raw_html."""
    slug: str
    url: str
    kind: str
    name: str
    tagline: str | None = None
    description: str | None = None
    logo_url: str | None = None
    banner_url: str | None = None
    gallery: list[str] = Field(default_factory=list)
    location: str | None = None
    address: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    email: str | None = None
    phone: str | None = None
    website: str | None = None
    socials: dict[str, str] = Field(default_factory=dict)
    company_type: str | None = None
    job_vacancy_type: str | None = None
    event_date: str | None = None
    registration_no: str | None = None
    responsibilities: str | None = None
    requirements: str | None = None
    working_arrangements: str | None = None
    apply_url: str | None = None
    has_deadline: bool = False
    logo_path: str | None = None
    banner_path: str | None = None
    taxonomies: list[TaxonomyTerm] = Field(default_factory=list)
    last_fetched_at: str = ""
    last_modified: str | None = None
