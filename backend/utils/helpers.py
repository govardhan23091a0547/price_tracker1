"""
utils/helpers.py
Shared utility functions used across the backend.
"""

import re
import logging
from urllib.parse import urlparse

logger = logging.getLogger(__name__)

# ── Store detection map ──
STORE_DOMAINS = {
    'amazon.in':   'amazon',
    'amazon.com':  'amazon',
    'amzn.in':     'amazon',   # Amazon short URLs
    'amzn.to':     'amazon',   # Amazon short URLs
    'flipkart.com':'flipkart',
    'myntra.com':  'myntra',
    'ajio.com':    'ajio',
}


def detect_store(url: str) -> str | None:
    """
    Identifies which e-commerce store a URL belongs to.
    Returns store name ('amazon', 'flipkart', etc.) or None if unsupported.

    Example:
        detect_store('https://www.amazon.in/dp/B09XYZ') → 'amazon'
        detect_store('https://www.example.com/product') → None
    """
    try:
        hostname = urlparse(url).hostname or ''
        hostname = hostname.lower().replace('www.', '')

        for domain, store in STORE_DOMAINS.items():
            if domain in hostname:
                return store

        return None
    except Exception:
        return None


def clean_price(price_text: str) -> float | None:
    """
    Extracts a numeric price from a messy string.
    Handles Indian number formatting (₹, commas, spaces).

    Examples:
        clean_price('₹24,990')      → 24990.0
        clean_price('Rs. 1,24,999') → 124999.0
        clean_price('24990.50')     → 24990.5
        clean_price('Free')         → None
        clean_price('')             → None
    """
    if not price_text:
        return None

    # Remove currency symbols, spaces, and non-numeric characters
    # Keep digits, commas, and decimal point
    cleaned = re.sub(r'[^\d,.]', '', price_text.strip())

    if not cleaned:
        return None

    # Remove commas (Indian format: 1,24,999)
    cleaned = cleaned.replace(',', '')

    try:
        price = float(cleaned)
        # Sanity check: prices should be between ₹1 and ₹10 crore
        if 1 <= price <= 10_00_00_000:
            return price
        return None
    except (ValueError, TypeError):
        return None


def format_price(amount: float) -> str:
    """
    Formats a price in Indian number system.
    Example: 124999 → '₹1,24,999'
    """
    if amount is None:
        return '₹—'
    # Use Indian locale formatting
    s = f"{int(amount):,}"
    # Convert to Indian format manually (last 3, then groups of 2)
    parts = s.split(',')
    if len(parts) > 1:
        # Already formatted by Python, re-do for Indian style
        n = int(amount)
        if n >= 1000:
            s = str(n)
            # Insert commas Indian style
            result = s[-3:]
            s = s[:-3]
            while s:
                result = s[-2:] + ',' + result
                s = s[:-2]
            # Clean up leading comma
            result = result.lstrip(',')
            return f'₹{result}'
    return f'₹{int(amount)}'


def is_valid_email(email: str) -> bool:
    """Simple email validation."""
    pattern = r'^[\w\.-]+@[\w\.-]+\.\w{2,}$'
    return bool(re.match(pattern, email.strip()))


def truncate(text: str, max_len: int = 80) -> str:
    """Truncates a string with ellipsis if too long."""
    if not text:
        return ''
    return text[:max_len] + '…' if len(text) > max_len else text
