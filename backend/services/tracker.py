"""
services/tracker.py
Core business logic:
- Add/remove URL trackers
- Compare prices
- Trigger email alerts when prices drop
"""

from models.database import get_db
from scraper.price_scraper import scrape_price
from services.email_service import send_price_drop_alert
from utils.helpers import detect_store
import logging
from datetime import datetime

logger = logging.getLogger(__name__)


# ════════════════════════════════════════
# ADD A NEW TRACKER
# ════════════════════════════════════════
def add_tracker(url: str, email: str, target_price: float = 0) -> dict:
    """
    Adds a new product URL to the tracking database.
    Immediately scrapes the current price as the baseline.
    """
    # Validate the store
    store = detect_store(url)
    if not store:
        return {
            'success': False,
            'error': 'URL must be from Amazon, Flipkart, Myntra, or AJIO'
        }

    # Scrape initial price
    logger.info(f"Scraping initial price for new tracker: {url[:60]}")
    scraped = scrape_price(url)

    if not scraped['success']:
        return {
            'success': False,
            'error': f"Could not fetch price: {scraped['error']}"
        }

    current_price = scraped['price']
    product_name  = scraped.get('name', 'Unknown Product')

    db = get_db()
    try:
        # Check if this URL+email combo already exists
        existing = db.execute(
            'SELECT id FROM trackers WHERE url = ? AND email = ?',
            (url, email)
        ).fetchone()

        if existing:
            return {
                'success': False,
                'error': 'You are already tracking this product with this email'
            }

        # Insert new tracker
        cursor = db.execute(
            '''INSERT INTO trackers
               (url, email, store, product_name, initial_price, current_price,
                target_price, created_at, last_checked)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)''',
            (
                url, email, store, product_name,
                current_price, current_price,
                target_price or 0,
                datetime.now().isoformat(),
                datetime.now().isoformat()
            )
        )
        db.commit()
        tracker_id = cursor.lastrowid

        # Log initial price in history
        _log_price(db, tracker_id, current_price)

        logger.info(f"Tracker #{tracker_id} added: {product_name[:50]} @ ₹{current_price}")
        return {
            'success': True,
            'tracker_id': tracker_id,
            'product_name': product_name,
            'current_price': current_price,
            'store': store,
            'message': f'Now tracking {product_name} at ₹{current_price:,.0f}'
        }

    except Exception as e:
        logger.error(f"DB error adding tracker: {e}")
        return {'success': False, 'error': 'Database error: ' + str(e)}
    finally:
        db.close()


# ════════════════════════════════════════
# GET ALL TRACKERS FOR AN EMAIL
# ════════════════════════════════════════
def get_trackers(email: str) -> dict:
    """Returns all active trackers for a given email address."""
    db = get_db()
    try:
        rows = db.execute(
            'SELECT * FROM trackers WHERE email = ? ORDER BY created_at DESC',
            (email,)
        ).fetchall()

        trackers = [dict(row) for row in rows]
        return {'success': True, 'trackers': trackers, 'count': len(trackers)}

    except Exception as e:
        return {'success': False, 'error': str(e)}
    finally:
        db.close()


# ════════════════════════════════════════
# REMOVE A TRACKER
# ════════════════════════════════════════
def remove_tracker(tracker_id: int) -> dict:
    """Deletes a tracker by its ID."""
    db = get_db()
    try:
        db.execute('DELETE FROM trackers WHERE id = ?', (tracker_id,))
        db.execute('DELETE FROM price_history WHERE tracker_id = ?', (tracker_id,))
        db.commit()
        return {'success': True, 'message': f'Tracker #{tracker_id} removed'}
    except Exception as e:
        return {'success': False, 'error': str(e)}
    finally:
        db.close()


# ════════════════════════════════════════
# GET PRICE HISTORY FOR A URL
# ════════════════════════════════════════
def get_price_history(url: str) -> dict:
    """Returns price history records for a given URL."""
    db = get_db()
    try:
        rows = db.execute(
            '''SELECT ph.price, ph.recorded_at
               FROM price_history ph
               JOIN trackers t ON ph.tracker_id = t.id
               WHERE t.url = ?
               ORDER BY ph.recorded_at ASC''',
            (url,)
        ).fetchall()

        history = [{'price': row['price'], 'date': row['recorded_at']} for row in rows]
        return {'success': True, 'history': history}

    except Exception as e:
        return {'success': False, 'error': str(e)}
    finally:
        db.close()


# ════════════════════════════════════════
# CHECK ALL TRACKERS (called by scheduler)
# ════════════════════════════════════════
def check_all_trackers():
    """
    Main function called every 6 hours.
    Loops through all active trackers, scrapes their current prices,
    compares with last known price, and sends email if price dropped.
    """
    db = get_db()
    try:
        trackers = db.execute('SELECT * FROM trackers').fetchall()
        logger.info(f"Starting price check for {len(trackers)} tracker(s)...")

        for tracker in trackers:
            _check_single_tracker(tracker, db)

        db.commit()
        logger.info("Price check complete.")

    except Exception as e:
        logger.error(f"Error in check_all_trackers: {e}")
    finally:
        db.close()


def _check_single_tracker(tracker, db):
    """Checks one tracker's price and handles alerts."""
    tracker_id    = tracker['id']
    url           = tracker['url']
    email         = tracker['email']
    product_name  = tracker['product_name']
    last_price    = tracker['current_price']
    target_price  = tracker['target_price']

    scraped = scrape_price(url)

    if not scraped['success']:
        logger.warning(f"Scrape failed for tracker #{tracker_id}: {scraped['error']}")
        return

    new_price = scraped['price']
    _log_price(db, tracker_id, new_price)

    # Update last_checked and current_price
    db.execute(
        'UPDATE trackers SET current_price = ?, last_checked = ? WHERE id = ?',
        (new_price, datetime.now().isoformat(), tracker_id)
    )

    # Determine if we should alert
    should_alert = False
    reason = ''

    if new_price < last_price:
        drop_amount = last_price - new_price
        drop_pct    = round((drop_amount / last_price) * 100, 1)
        should_alert = True
        reason = f'Price dropped by ₹{drop_amount:,.0f} ({drop_pct}%)'
        logger.info(f"PRICE DROP! {product_name[:40]}: ₹{last_price} → ₹{new_price}")

    if target_price and new_price <= target_price and new_price < last_price:
        should_alert = True
        reason += f' | Hit your target price of ₹{target_price:,.0f}!'

    if should_alert:
        send_price_drop_alert(
            to_email=email,
            product_name=product_name,
            old_price=last_price,
            new_price=new_price,
            url=url,
            store=tracker['store']
        )


def _log_price(db, tracker_id: int, price: float):
    """Records a price entry in the history table."""
    db.execute(
        'INSERT INTO price_history (tracker_id, price, recorded_at) VALUES (?, ?, ?)',
        (tracker_id, price, datetime.now().isoformat())
    )
