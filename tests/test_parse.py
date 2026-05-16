from pathlib import Path
import pytest
from wikiimpact.parse import parse_listing

FIXTURES = Path(__file__).parent / "fixtures"


def html(name: str) -> str:
    return (FIXTURES / name).read_text(encoding="utf-8")


class TestCompanyListing:
    def setup_method(self):
        self.listing = parse_listing(
            html("company_teach_for_malaysia.html"),
            "https://www.wikiimpact.com/listing/teach-for-malaysia/",
        )

    def test_kind(self):
        assert self.listing.kind == "company"

    def test_name(self):
        assert self.listing.name == "Teach For Malaysia"

    def test_slug(self):
        assert self.listing.slug == "teach-for-malaysia"

    def test_description_not_empty(self):
        assert self.listing.description
        assert "education" in self.listing.description.lower()

    def test_email(self):
        assert self.listing.email == "getinvolved@teachformalaysia.org"

    def test_logo_url(self):
        assert self.listing.logo_url
        assert "wikiimpact.com" in self.listing.logo_url

    def test_banner_url(self):
        assert self.listing.banner_url
        assert self.listing.banner_url.startswith("https://")

    def test_socials_facebook(self):
        assert "facebook" in self.listing.socials
        assert "TeachForMalaysia" in self.listing.socials["facebook"]

    def test_socials_instagram(self):
        assert "instagram" in self.listing.socials

    def test_socials_twitter(self):
        assert "twitter" in self.listing.socials

    def test_socials_linkedin(self):
        assert "linkedin" in self.listing.socials

    def test_taxonomy_company_type(self):
        types = {t.taxonomy for t in self.listing.taxonomies}
        assert "company-type" in types

    def test_taxonomy_location(self):
        locs = [t for t in self.listing.taxonomies if t.taxonomy == "location"]
        assert locs
        assert any("kuala-lumpur" in t.term_slug for t in locs)

    def test_taxonomy_category(self):
        cats = [t for t in self.listing.taxonomies if t.taxonomy == "category"]
        assert cats

    def test_content_hash_non_empty(self):
        assert len(self.listing.content_hash) == 64


class TestJobListing:
    def setup_method(self):
        self.listing = parse_listing(
            html("job_fundraising_manager.html"),
            "https://www.wikiimpact.com/listing/fundraising-manager-4/",
        )

    def test_kind(self):
        assert self.listing.kind == "job"

    def test_name(self):
        assert "Fundraising" in self.listing.name

    def test_description_not_empty(self):
        assert self.listing.description
        assert len(self.listing.description) > 20

    def test_job_vacancy_type(self):
        assert self.listing.job_vacancy_type in ("full-time", "full_time", "fulltime", None) or \
               any(t.taxonomy == "job-vacancy-type" for t in self.listing.taxonomies)

    def test_website_external(self):
        assert self.listing.website
        assert "wikiimpact.com" not in self.listing.website

    def test_taxonomy_job_vacancy_type(self):
        taxes = {t.taxonomy for t in self.listing.taxonomies}
        assert "job-vacancy-type" in taxes


class TestEventListing:
    def setup_method(self):
        self.listing = parse_listing(
            html("event_media_solidarity.html"),
            "https://www.wikiimpact.com/listing/media-solidarity-festival-2026/",
        )

    def test_kind(self):
        assert self.listing.kind == "event"

    def test_name(self):
        assert "Media Solidarity" in self.listing.name

    def test_description_not_empty(self):
        assert self.listing.description
        assert "journalist" in self.listing.description.lower()

    def test_banner_url(self):
        assert self.listing.banner_url
        assert self.listing.banner_url.startswith("https://")

    def test_taxonomy_events_type(self):
        taxes = {t.taxonomy for t in self.listing.taxonomies}
        assert "events-type" in taxes


class TestCompanyRichFields:
    """yayasan-sukarelawan-siswa-yss — all dynamic fields present (phone, address, coords, socials)."""

    def setup_method(self):
        self.listing = parse_listing(
            html("company_yss.html"),
            "https://www.wikiimpact.com/listing/yayasan-sukarelawan-siswa-yss/",
        )

    def test_kind(self):
        assert self.listing.kind == "company"

    def test_phone_plain_text(self):
        assert self.listing.phone == "0380918135"

    def test_address_present(self):
        assert self.listing.address is not None
        assert "Putrajaya" in self.listing.address

    def test_coordinates_present(self):
        assert self.listing.latitude is not None
        assert self.listing.longitude is not None
        assert abs(self.listing.latitude - 2.94339) < 0.01
        assert abs(self.listing.longitude - 101.70947) < 0.01

    def test_socials_at_least_four(self):
        assert len(self.listing.socials) >= 4

    def test_logo_url_present(self):
        assert self.listing.logo_url
        assert self.listing.logo_url.startswith("https://")

    def test_banner_url_present(self):
        assert self.listing.banner_url
        assert self.listing.banner_url.startswith("https://")

    def test_email_present(self):
        assert self.listing.email
        assert "@" in self.listing.email

    def test_website_present(self):
        assert self.listing.website
        assert "wikiimpact.com" not in self.listing.website


class TestCompanyMinimalFields:
    """sayur-kita-asia — minimal listing: no CTA buttons, website only in details block, 1 social."""

    def setup_method(self):
        self.listing = parse_listing(
            html("company_sayur_kita.html"),
            "https://www.wikiimpact.com/listing/sayur-kita-asia/",
        )

    def test_kind(self):
        assert self.listing.kind == "company"

    def test_phone_is_none(self):
        assert self.listing.phone is None

    def test_website_via_details_block(self):
        assert self.listing.website is not None
        assert "naviinthefarmer" in self.listing.website

    def test_logo_via_avatar_fallback(self):
        assert self.listing.logo_url is not None
        assert self.listing.logo_url.startswith("https://")

    def test_banner_via_cover_fallback(self):
        assert self.listing.banner_url is not None
        assert self.listing.banner_url.startswith("https://")

    def test_address_none_when_no_map(self):
        # sayur-kita has no map block, so address/coords should be None
        assert self.listing.address is None
        assert self.listing.latitude is None
        assert self.listing.longitude is None


class TestJobListing2:
    """development-partnerships-executive-2 — full job with responsibilities, requirements, apply_url, deadline."""

    def setup_method(self):
        self.listing = parse_listing(
            html("job_dev_partnerships.html"),
            "https://www.wikiimpact.com/listing/development-partnerships-executive-2/",
        )

    def test_kind(self):
        assert self.listing.kind == "job"

    def test_name(self):
        assert "Partnerships" in self.listing.name

    def test_description_not_empty(self):
        assert self.listing.description
        assert len(self.listing.description) > 20

    def test_responsibilities_present(self):
        assert self.listing.responsibilities is not None
        assert len(self.listing.responsibilities) > 10

    def test_requirements_present(self):
        assert self.listing.requirements is not None
        assert len(self.listing.requirements) > 10

    def test_apply_url_present(self):
        assert self.listing.apply_url is not None
        assert self.listing.apply_url.startswith("http")

    def test_has_deadline_true(self):
        assert self.listing.has_deadline is True

    def test_email_present(self):
        assert self.listing.email
        assert "@" in self.listing.email

    def test_logo_url_present(self):
        assert self.listing.logo_url
        assert self.listing.logo_url.startswith("https://")

    def test_banner_url_present(self):
        assert self.listing.banner_url
        assert self.listing.banner_url.startswith("https://")

    def test_job_vacancy_type_in_taxonomies(self):
        taxes = {t.taxonomy for t in self.listing.taxonomies}
        assert "job-vacancy-type" in taxes
