"""
Server-side validators for dates, controlled choices, and approved HTTPS URLs.
"""

import ipaddress
import re
from urllib.parse import urlparse

from django.core.exceptions import ValidationError
from django.utils import timezone


def validate_date_order(start_date, end_date, start_label="start date", end_label="end date"):
    if start_date and end_date and end_date < start_date:
        raise ValidationError(f"The {end_label} cannot be earlier than the {start_label}.")


def validate_not_future_date(value, field_label="date"):
    if value and value > timezone.localdate():
        raise ValidationError(f"The {field_label} cannot be in the future.")


def validate_https_url_basics(url: str) -> urlparse:
    if not url or any(ch.isspace() for ch in url):
        raise ValidationError("Please enter a valid HTTPS URL without spaces.")

    if re.search(r"[\x00-\x1f\x7f]", url):
        raise ValidationError("URL contains invalid characters.")

    parsed = urlparse(url)
    if parsed.scheme.lower() != "https":
        raise ValidationError("Only HTTPS URLs are allowed.")

    if parsed.username or parsed.password:
        raise ValidationError("URLs must not contain embedded credentials.")

    hostname = parsed.hostname
    if not hostname:
        raise ValidationError("URL must include a valid hostname.")

    # Reject raw IP addresses
    try:
        ipaddress.ip_address(hostname)
    except ValueError:
        pass
    else:
        raise ValidationError("IP addresses are not permitted in URLs.")

    return parsed


def validate_https_domain(url: str, allowed_domains: list[str], allow_subdomains: bool = True):
    parsed = validate_https_url_basics(url)
    host = parsed.hostname.lower().rstrip(".")
    normalized_domains = [d.strip().lower().lstrip(".") for d in allowed_domains if d.strip()]

    for domain in normalized_domains:
        if host == domain:
            return
        if allow_subdomains and host.endswith(f".{domain}"):
            return

    raise ValidationError("This URL is not from an approved platform.")
