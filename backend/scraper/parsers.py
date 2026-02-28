"""
scraper/parsers.py
Store-specific HTML parsing functions using BeautifulSoup.
Each function takes (soup, url) and returns a result dict.

NOTE: E-commerce sites change their HTML frequently.
If a parser stops working, update the CSS selectors below.
"""

from bs4 import BeautifulSoup
from utils.helpers import clean_price
import logging

logger = logging.getLogger(__name__)


# ════════════════════════════════════════
# AMAZON INDIA PARSER
# ════════════════════════════════════════
def parse_amazon(soup: BeautifulSoup, url: str) -> dict:
    """
    Parses Amazon India product pages.
    Uses comprehensive selector list covering all Amazon page layouts (2024-2025).
    """
    # ── Product name ──
    name = None
    for name_id in ['productTitle', 'title']:
        tag = soup.find('span', {'id': name_id})
        if tag:
            name = tag.get_text(strip=True)
            break

    # ── Price: try every known Amazon price selector ──
    price = None
    price_selectors = [
        # 2024-2025 layouts — most reliable first
        '.priceToPay .a-offscreen',
        '.apexPriceToPay .a-offscreen',
        '#corePrice_feature_div .a-offscreen',
        '#corePriceDisplay_desktop_feature_div .a-offscreen',
        '.a-price .a-offscreen',
        # Older layouts
        '#priceblock_ourprice',
        '#priceblock_dealprice',
        '#priceblock_saleprice',
        '#price_inside_buybox',
        '#newBuyBoxPrice',
        # Whole + fraction combine
        '.a-price-whole',
    ]

    for selector in price_selectors:
        tag = soup.select_one(selector)
        if tag:
            raw = tag.get_text(strip=True)
            price = clean_price(raw)
            if price and price > 0:
                # If we used .a-price-whole, also get fraction
                if selector == '.a-price-whole':
                    frac_tag = soup.select_one('.a-price-fraction')
                    if frac_tag:
                        try:
                            price = float(f"{int(price)}.{frac_tag.get_text(strip=True)}")
                        except Exception:
                            pass
                break

    # ── Last resort: scan all text nodes for ₹ price ──
    if not price:
        import re
        for tag in soup.find_all(string=re.compile(r'₹\s*\d')):
            candidate = clean_price(tag)
            if candidate and 100 < candidate < 10_000_000:
                price = candidate
                break

    if not price:
        return {'success': False, 'error': 'Could not extract price from Amazon page. The page may require login or is blocked.'}

    return {
        'success': True,
        'price': price,
        'name': name or 'Amazon Product',
        'currency': 'INR'
    }


# ════════════════════════════════════════
# FLIPKART PARSER
# ════════════════════════════════════════
def parse_flipkart(soup: BeautifulSoup, url: str) -> dict:
    """
    Parses Flipkart product pages.
    Flipkart uses obfuscated/dynamic class names that change frequently.
    We use multiple layered strategies to extract price robustly.
    """
    import re

    # ── Product name: try many known selectors ──
    name = None
    name_selectors = [
        'span.B_NuCI', 'h1.yhB1nd', 'span.VU-ZEz',
        'h1._6EBuvT', 'h1 span', 'h1',
        'div._4rR01T', 'p.AMkRBM', 'p._4rR01T',
    ]
    for selector in name_selectors:
        tag = soup.select_one(selector)
        if tag:
            text = tag.get_text(strip=True)
            if len(text) > 3:
                name = text
                break

    # ── Price strategy 1: known dynamic class patterns ──
    price = None
    price_selectors = [
        # 2024-2025 Flipkart layouts
        'div.Nx9bqj.CxhGGd',      # Current main price
        'div.Nx9bqj',              # Price wrapper
        'div._30jeq3._16Jk6d',    # Old: discounted price
        'div._30jeq3',             # Old: regular price
        'div.UOCQB1._7UHT_7',     # Variant
        'div._3I9_wc._2p6lqe',    # Another variant
        'div._3qQ9m1',             # Price block
        'div.CEmiEU div._30jeq3',
        'div._25b18c ._30jeq3',
        'div._16Jk6d',
    ]
    for selector in price_selectors:
        tag = soup.select_one(selector)
        if tag:
            price = clean_price(tag.get_text(strip=True))
            if price and price > 0:
                break

    # ── Price strategy 2: find any div/span containing ₹ with a number ──
    if not price:
        for tag in soup.find_all(['div', 'span']):
            text = tag.get_text(strip=True)
            if '₹' in text and re.search(r'₹\s*\d{2,}', text):
                candidate = clean_price(text)
                if candidate and 10 < candidate < 10_000_000:
                    price = candidate
                    break

    # ── Price strategy 3: JSON-LD structured data ──
    if not price:
        for script in soup.find_all('script', type='application/ld+json'):
            try:
                import json
                data = json.loads(script.string or '')
                offers = data.get('offers', {})
                if isinstance(offers, list):
                    offers = offers[0]
                p = offers.get('price') or offers.get('lowPrice')
                if p:
                    candidate = clean_price(str(p))
                    if candidate and candidate > 0:
                        price = candidate
                        break
            except Exception:
                continue

    if not price:
        return {'success': False, 'error': 'Could not extract price from Flipkart page. Flipkart may have updated their layout.'}

    return {
        'success': True,
        'price': price,
        'name': name or 'Flipkart Product',
        'currency': 'INR'
    }


# ════════════════════════════════════════
# MYNTRA PARSER
# ════════════════════════════════════════
def parse_myntra(soup: BeautifulSoup, url: str) -> dict:
    """
    Parses Myntra product pages.
    Myntra is heavily JS-rendered; we parse what static HTML is available.
    For production, consider using Selenium for JS-rendered pages.
    """
    # Product name
    name = None
    for selector in ['h1.pdp-title', 'h1.pdp-name', '.pdp-product-description-content h1']:
        tag = soup.select_one(selector)
        if tag:
            name = tag.get_text(strip=True)
            break

    # Brand
    brand = None
    brand_tag = soup.select_one('h1.pdp-title') or soup.select_one('.pdp-brand-name')
    if brand_tag:
        brand = brand_tag.get_text(strip=True)

    # Price
    price = None
    price_selectors = [
        'span.pdp-price strong',
        '.pdp-discount-container span',
        'span.pdp-mrp strong',
        '.pdp-price',
    ]

    for selector in price_selectors:
        tag = soup.select_one(selector)
        if tag:
            price = clean_price(tag.get_text(strip=True))
            if price and price > 0:
                break

    if not price:
        # Myntra might block scraping — return informative error
        return {
            'success': False,
            'error': 'Myntra may require JS rendering. Price extraction failed.'
        }

    full_name = f"{brand} {name}" if brand and name and brand != name else (name or 'Myntra Product')
    return {
        'success': True,
        'price': price,
        'name': full_name,
        'currency': 'INR'
    }


# ════════════════════════════════════════
# AJIO PARSER
# ════════════════════════════════════════
def parse_ajio(soup: BeautifulSoup, url: str) -> dict:
    """
    Parses AJIO product pages.
    AJIO is also JS-heavy; we parse static HTML.
    """
    # Product name
    name = None
    for selector in ['h1.prod-name', '.prod-brand-name h1', 'h1']:
        tag = soup.select_one(selector)
        if tag:
            name = tag.get_text(strip=True)
            break

    # Price
    price = None
    price_selectors = [
        'div.prod-sp',
        'span.prod-sp',
        '.prod-discounted-price',
        'strong.prod-sp',
    ]

    for selector in price_selectors:
        tag = soup.select_one(selector)
        if tag:
            price = clean_price(tag.get_text(strip=True))
            if price and price > 0:
                break

    if not price:
        return {
            'success': False,
            'error': 'AJIO may require JS rendering. Price extraction failed.'
        }

    return {
        'success': True,
        'price': price,
        'name': name or 'AJIO Product',
        'currency': 'INR'
    }
