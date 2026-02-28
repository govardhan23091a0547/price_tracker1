"""
scraper/price_scraper.py

Strategy:
- Amazon  → requests + BeautifulSoup (fast, works well)
- Flipkart → Playwright headless browser (JS-rendered)
- Myntra   → Playwright headless browser (JS-rendered)
- AJIO     → Playwright headless browser (JS-rendered)
"""

import requests
import json
import re
import time
import random
import logging
from bs4 import BeautifulSoup
from utils.helpers import detect_store, clean_price

logger = logging.getLogger(__name__)

USER_AGENTS = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 Firefox/125.0',
]


# ═══════════════════════════════════════════════════
# SHARED HELPERS
# ═══════════════════════════════════════════════════

def _extract_json_ld(html: str) -> dict:
    """Extract price/name from JSON-LD structured data embedded in page HTML."""
    try:
        matches = re.findall(r'<script[^>]+type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',
                             html, re.DOTALL | re.IGNORECASE)
        for raw in matches:
            try:
                data = json.loads(raw.strip())
                if isinstance(data, list):
                    data = data[0]
                if '@graph' in data:
                    for item in data['@graph']:
                        if item.get('@type') in ('Product', 'IndividualProduct'):
                            data = item
                            break
                if data.get('@type') in ('Product', 'IndividualProduct'):
                    name = data.get('name', '')
                    offers = data.get('offers', {})
                    if isinstance(offers, list):
                        offers = offers[0]
                    price_val = offers.get('price') or offers.get('lowPrice')
                    price = clean_price(str(price_val)) if price_val else None
                    if price and price > 0:
                        return {'price': price, 'name': name}
            except Exception:
                continue
    except Exception:
        pass
    return {}


def _scan_for_price(html: str, min_price=50) -> float | None:
    """Scan raw HTML text for Indian rupee price patterns."""
    # Look for ₹ followed by number (handles ₹69,999 or ₹ 69999)
    matches = re.findall(r'[₹\u20b9][\s]*([\d,]+(?:\.\d{1,2})?)', html)
    candidates = []
    for m in matches:
        p = clean_price(m)
        if p and min_price < p < 10_000_000:
            candidates.append(p)
    if candidates:
        # Most frequent value is most likely the actual price
        from collections import Counter
        return Counter(candidates).most_common(1)[0][0]
    return None


# ═══════════════════════════════════════════════════
# AMAZON — requests based (works well, no JS needed)
# ═══════════════════════════════════════════════════

def scrape_amazon(url: str) -> dict:
    headers = {
        'User-Agent': random.choice(USER_AGENTS),
        'Accept-Language': 'en-IN,en;q=0.9',
        'Accept': 'text/html,application/xhtml+xml,*/*;q=0.8',
        'Referer': 'https://www.amazon.in/',
        'Accept-Encoding': 'gzip, deflate, br',
    }
    try:
        r = requests.get(url, headers=headers, timeout=20)
        r.raise_for_status()
        html = r.text
    except requests.exceptions.HTTPError as e:
        return {'success': False, 'error': f'Amazon HTTP {e.response.status_code} — check URL'}
    except Exception as e:
        return {'success': False, 'error': f'Amazon request failed: {str(e)[:80]}'}

    soup = BeautifulSoup(html, 'html.parser')

    # Name
    name = None
    for nid in ['productTitle', 'title']:
        t = soup.find('span', {'id': nid})
        if t:
            name = t.get_text(strip=True)
            break

    # Price — try CSS selectors
    price = None
    for sel in [
        '.priceToPay .a-offscreen', '.apexPriceToPay .a-offscreen',
        '#corePrice_feature_div .a-offscreen',
        '#corePriceDisplay_desktop_feature_div .a-offscreen',
        '.a-price .a-offscreen', '#priceblock_ourprice',
        '#priceblock_dealprice', '#price_inside_buybox', '#newBuyBoxPrice',
    ]:
        t = soup.select_one(sel)
        if t:
            p = clean_price(t.get_text(strip=True))
            if p and p > 0:
                price = p
                break

    # Fallback: JSON-LD
    if not price:
        jld = _extract_json_ld(html)
        price = jld.get('price')
        if not name:
            name = jld.get('name', '')

    # Fallback: raw scan
    if not price:
        price = _scan_for_price(html, min_price=100)

    if not price:
        return {'success': False, 'error': 'Amazon: Could not extract price. The page may require login.'}

    return {'success': True, 'price': price, 'name': name or 'Amazon Product', 'currency': 'INR'}


# ═══════════════════════════════════════════════════
# PLAYWRIGHT-BASED SCRAPER (Flipkart, Myntra, AJIO)
# ═══════════════════════════════════════════════════

def _scrape_with_playwright(url: str, store: str) -> dict:
    """
    Uses Playwright headless Chromium to load the full JS-rendered page,
    then extracts price using CSS selectors + JSON-LD + text scan.
    """
    try:
        from playwright.sync_api import sync_playwright, TimeoutError as PWTimeout
    except ImportError:
        return {'success': False, 'error': f'Playwright not installed. Run: pip install playwright && playwright install chromium'}

    selectors = {
        'flipkart': [
            'div.Nx9bqj.CxhGGd', 'div.Nx9bqj', 'div._30jeq3._16Jk6d',
            'div._30jeq3', 'div.UOCQB1', 'div._3I9_wc', 'div.dyC4hf',
            'div.CEmiEU div._30jeq3', 'div._16Jk6d',
        ],
        'myntra': [
            'span.pdp-price strong', 'div.pdp-price-info span',
            '.pdp-discount-container .pdp-price strong',
            'span.pdp-mrp strong', '.pdp-price',
            'div.pdp-price strong', 'p.pdp-price',
        ],
        'ajio': [
            'div.prod-sp', 'span.prod-sp', '.prod-discounted-price',
            'strong.prod-sp', '.price-con', '.prod-price-final',
            '.rilrtl-product-price', 'div.price strong',
        ],
    }

    name_selectors = {
        'flipkart': ['span.B_NuCI', 'h1.yhB1nd', 'span.VU-ZEz', 'h1._6EBuvT', 'div._4rR01T', 'h1'],
        'myntra':   ['h1.pdp-title', 'h1.pdp-name', 'h1'],
        'ajio':     ['h1.prod-name', '.prod-brand-name', 'h1'],
    }

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                headless=True,
                args=['--no-sandbox', '--disable-setuid-sandbox',
                      '--disable-dev-shm-usage', '--disable-gpu']
            )
            ctx = browser.new_context(
                user_agent=random.choice(USER_AGENTS),
                locale='en-IN',
                viewport={'width': 1280, 'height': 800},
                extra_http_headers={
                    'Accept-Language': 'en-IN,en;q=0.9',
                    'Accept': 'text/html,application/xhtml+xml,*/*;q=0.8',
                }
            )
            page = ctx.new_page()

            # Block images/fonts/media to load faster
            page.route("**/*.{png,jpg,jpeg,gif,webp,svg,woff,woff2,ttf,mp4,mp3}", lambda r: r.abort())

            logger.info(f"Playwright loading {store}: {url[:70]}...")
            try:
                page.goto(url, wait_until='domcontentloaded', timeout=30000)
                # Wait a moment for price elements to render
                page.wait_for_timeout(2000)
            except PWTimeout:
                browser.close()
                return {'success': False, 'error': f'{store.capitalize()}: Page load timed out.'}

            html = page.content()

            # Try CSS selectors first
            price = None
            for sel in selectors.get(store, []):
                try:
                    el = page.query_selector(sel)
                    if el:
                        txt = el.inner_text()
                        p = clean_price(txt)
                        if p and p > 0:
                            price = p
                            break
                except Exception:
                    continue

            # Get name
            name = None
            for sel in name_selectors.get(store, ['h1']):
                try:
                    el = page.query_selector(sel)
                    if el:
                        txt = el.inner_text().strip()
                        if len(txt) > 2:
                            name = txt
                            break
                except Exception:
                    continue

            browser.close()

            # Fallback: JSON-LD from full rendered HTML
            if not price:
                jld = _extract_json_ld(html)
                price = jld.get('price')
                if not name:
                    name = jld.get('name', '')

            # Fallback: raw text scan
            if not price:
                price = _scan_for_price(html, min_price=50)

            if not price:
                return {'success': False,
                        'error': f'{store.capitalize()}: Could not find price on page. The store may have changed their layout.'}

            return {'success': True, 'price': price, 'name': name or f'{store.capitalize()} Product', 'currency': 'INR'}

    except Exception as e:
        logger.error(f"Playwright error for {store}: {e}")
        return {'success': False, 'error': f'{store.capitalize()}: Browser error — {str(e)[:100]}'}


# ═══════════════════════════════════════════════════
# MAIN SCRAPE FUNCTION
# ═══════════════════════════════════════════════════

def scrape_price(url: str) -> dict:
    """
    Main entry. Detects store and uses the right scraping method.
    Returns {'success': True/False, 'price', 'name', 'store', 'url'}
    """
    store = detect_store(url)
    if not store:
        return {'success': False, 'error': 'Unsupported URL. Use Amazon, Flipkart, Myntra, or AJIO.'}

    logger.info(f"Scraping [{store}]: {url[:80]}")
    time.sleep(random.uniform(0.5, 1.5))

    if store == 'amazon':
        result = scrape_amazon(url)
    else:
        # Flipkart, Myntra, AJIO — all need JS rendering
        result = _scrape_with_playwright(url, store)

    if result.get('success'):
        result['store'] = store
        result['url'] = url
        logger.info(f"✅ Got ₹{result['price']} for: {result.get('name','?')[:50]}")
    else:
        logger.warning(f"❌ Failed [{store}]: {result.get('error')}")

    return result
