"""
PriceTracker – app.py
Flask main server. Automatically installs required packages on first run.
Run with: python app.py
"""

import subprocess
import sys
import os

# ── AUTO-INSTALL PACKAGES (Fix 7) ──
# This runs pip install automatically so you never need to do it manually.
def install_packages():
    req_file = os.path.join(os.path.dirname(__file__), 'requirements.txt')
    if not os.path.exists(req_file):
        return
    print("📦 Checking and installing required packages...")
    try:
        subprocess.check_call(
            [sys.executable, '-m', 'pip', 'install', '-r', req_file, '--quiet'],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL
        )
        print("✅ All packages ready.")
    except Exception as e:
        print(f"⚠️  Package install warning: {e}. Continuing anyway...")

install_packages()  # Run before importing anything else

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from models.database import init_db, get_db
from services.tracker import add_tracker, get_trackers, remove_tracker, get_price_history
from services.auth_service import request_otp, verify_otp, get_user, update_user_name
from services.scheduler import start_scheduler
from utils.config import Config
import logging

# ── Logging Setup ──
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(message)s'
)
logger = logging.getLogger(__name__)

# ── Flask App ──
FRONTEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'frontend'))
app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path='')
CORS(app)  # Allow frontend to call this API
app.config.from_object(Config)


# ════════════════════════════════════════
# SERVE FRONTEND
# ════════════════════════════════════════
@app.route('/')
def serve_index():
    return send_from_directory(FRONTEND_DIR, 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    full_path = os.path.join(FRONTEND_DIR, path)
    if os.path.exists(full_path):
        return send_from_directory(FRONTEND_DIR, path)
    return send_from_directory(FRONTEND_DIR, 'index.html')


# ════════════════════════════════════════
# HEALTH CHECK
# ════════════════════════════════════════
@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'message': 'PriceTracker API is running'})


# ════════════════════════════════════════
# AUTH – STEP 1: REQUEST OTP
# ════════════════════════════════════════
@app.route('/api/auth/request-otp', methods=['POST'])
def request_otp_route():
    """
    POST /api/auth/request-otp
    Body: { "email": "user@gmail.com" }
    Sends a 6-digit OTP to the user's email.
    """
    data  = request.get_json()
    email = (data or {}).get('email', '').strip()
    if not email:
        return jsonify({'error': 'Email is required'}), 400

    result = request_otp(email)
    status = 200 if result['success'] else 400
    return jsonify(result), status


# ════════════════════════════════════════
# AUTH – STEP 2: VERIFY OTP (LOGIN)
# ════════════════════════════════════════
@app.route('/api/auth/verify-otp', methods=['POST'])
def verify_otp_route():
    """
    POST /api/auth/verify-otp
    Body: { "email": "user@gmail.com", "otp": "123456" }
    Verifies OTP and returns session token + user info.
    """
    data  = request.get_json() or {}
    email = data.get('email', '').strip()
    otp   = data.get('otp', '').strip()

    if not email or not otp:
        return jsonify({'error': 'Email and OTP are required'}), 400

    result = verify_otp(email, otp)
    status = 200 if result['success'] else 400
    return jsonify(result), status


# ════════════════════════════════════════
# AUTH – GET USER INFO
# ════════════════════════════════════════
@app.route('/api/auth/user', methods=['GET'])
def user_info():
    """
    GET /api/auth/user?email=user@gmail.com
    Returns user profile information.
    """
    email = request.args.get('email', '').strip()
    if not email:
        return jsonify({'error': 'Email is required'}), 400

    result = get_user(email)
    return jsonify(result)


# ════════════════════════════════════════
# AUTH – UPDATE NAME
# ════════════════════════════════════════
@app.route('/api/auth/update-name', methods=['POST'])
def update_name():
    """
    POST /api/auth/update-name
    Body: { "email": "...", "name": "Alex Kumar" }
    """
    data  = request.get_json() or {}
    email = data.get('email', '').strip()
    name  = data.get('name', '').strip()
    if not email or not name:
        return jsonify({'error': 'Email and name are required'}), 400

    result = update_user_name(email, name)
    return jsonify(result)


# ════════════════════════════════════════
# VALIDATE URL (test if scraping works)
# ════════════════════════════════════════
@app.route('/api/validate-url', methods=['POST'])
def validate_url():
    """
    POST /api/validate-url
    Body: { "url": "https://amazon.in/..." }
    Returns store name and whether URL is supported.
    """
    from utils.helpers import detect_store
    data = request.get_json() or {}
    url  = data.get('url', '').strip()
    if not url:
        return jsonify({'valid': False, 'error': 'No URL provided'}), 400
    store = detect_store(url)
    if not store:
        return jsonify({'valid': False, 'error': 'URL must be from Amazon, Flipkart, Myntra, or AJIO'})
    return jsonify({'valid': True, 'store': store})


# ════════════════════════════════════════
# ADD A PRODUCT TO TRACK
# ════════════════════════════════════════
@app.route('/api/track', methods=['POST'])
def track():
    """
    POST /api/track
    Body: { "url": "...", "email": "...", "target_price": 0 }
    Adds a URL to the tracking list.
    """
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    url = data.get('url', '').strip()
    email = data.get('email', '').strip()
    target_price = data.get('target_price', 0)

    if not url or not email:
        return jsonify({'error': 'URL and email are required'}), 400

    result = add_tracker(url, email, target_price)
    if result['success']:
        logger.info(f"New tracker added: {url} for {email}")
        return jsonify(result), 201
    else:
        return jsonify(result), 400


# ════════════════════════════════════════
# BULK TRACK — multiple URLs from file
# ════════════════════════════════════════
import threading

# In-memory job store for bulk track status
bulk_jobs = {}  # job_id -> {status, results, done, succeeded, failed}

@app.route('/api/track/bulk', methods=['POST'])
def track_bulk():
    """
    POST /api/track/bulk
    Body: { "urls": [...], "email": "..." }
    Starts a background job. Returns job_id immediately.
    Frontend polls /api/track/bulk/status/<job_id> to get results.
    """
    data  = request.get_json() or {}
    urls  = data.get('urls', [])
    email = data.get('email', '').strip()

    if not email:
        return jsonify({'error': 'Email is required'}), 400
    if not urls or not isinstance(urls, list):
        return jsonify({'error': 'urls array is required'}), 400

    # Clean URLs
    urls = [u.strip() for u in urls if u.strip()]

    import uuid
    job_id = str(uuid.uuid4())[:8]
    bulk_jobs[job_id] = {
        'done': False, 'succeeded': 0, 'failed': 0,
        'total': len(urls), 'results': [], 'processed': 0
    }

    def process_bulk(job_id, urls, email):
        for url in urls:
            result = add_tracker(url, email, 0)
            entry = {
                'url':           url,
                'success':       result['success'],
                'message':       result.get('message') or result.get('error', ''),
                'product_name':  result.get('product_name', ''),
                'current_price': result.get('current_price', 0),
                'tracker_id':    result.get('tracker_id', 0),
                'store':         result.get('store', '')
            }
            bulk_jobs[job_id]['results'].append(entry)
            bulk_jobs[job_id]['processed'] += 1
            if result['success']:
                bulk_jobs[job_id]['succeeded'] += 1
            else:
                bulk_jobs[job_id]['failed'] += 1
        bulk_jobs[job_id]['done'] = True
        logger.info(f"Bulk job {job_id} done: {bulk_jobs[job_id]['succeeded']} ok, {bulk_jobs[job_id]['failed']} failed")

    thread = threading.Thread(target=process_bulk, args=(job_id, urls, email), daemon=True)
    thread.start()

    return jsonify({'success': True, 'job_id': job_id, 'total': len(urls)}), 202


@app.route('/api/track/bulk/status/<job_id>', methods=['GET'])
def track_bulk_status(job_id):
    """
    GET /api/track/bulk/status/<job_id>
    Returns current progress and results of a bulk tracking job.
    """
    job = bulk_jobs.get(job_id)
    if not job:
        return jsonify({'error': 'Job not found'}), 404
    return jsonify({
        'done':      job['done'],
        'total':     job['total'],
        'processed': job['processed'],
        'succeeded': job['succeeded'],
        'failed':    job['failed'],
        'results':   job['results']
    })


# ════════════════════════════════════════
# GET ALL TRACKERS FOR AN EMAIL
# ════════════════════════════════════════
@app.route('/api/trackers', methods=['GET'])
def trackers():
    """
    GET /api/trackers?email=user@gmail.com
    Returns all tracked products for a given email.
    """
    email = request.args.get('email', '').strip()
    if not email:
        return jsonify({'error': 'Email is required'}), 400

    result = get_trackers(email)
    return jsonify(result)


# ════════════════════════════════════════
# REMOVE A TRACKER
# ════════════════════════════════════════
@app.route('/api/track/<int:tracker_id>', methods=['DELETE'])
def delete_tracker(tracker_id):
    """
    DELETE /api/track/<id>
    Removes a tracked product by ID.
    """
    result = remove_tracker(tracker_id)
    return jsonify(result)


# ════════════════════════════════════════
# PRICE HISTORY FOR A URL
# ════════════════════════════════════════
@app.route('/api/history', methods=['GET'])
def history():
    """
    GET /api/history?url=https://...
    Returns price history for a given product URL.
    """
    url = request.args.get('url', '').strip()
    if not url:
        return jsonify({'error': 'URL is required'}), 400

    result = get_price_history(url)
    return jsonify(result)


# ════════════════════════════════════════
# MANUALLY TRIGGER A PRICE CHECK (for testing)
# ════════════════════════════════════════
@app.route('/api/check-now', methods=['POST'])
def check_now():
    """
    POST /api/check-now
    Manually triggers price checking for all trackers.
    """
    from services.scheduler import run_price_check_now
    run_price_check_now()
    return jsonify({'message': 'Price check triggered for all trackers'})


# ════════════════════════════════════════
# TEST EMAIL — verify Gmail alerts work (Fix 1)
# ════════════════════════════════════════
@app.route('/api/test-email', methods=['POST'])
def test_email():
    """
    POST /api/test-email
    Body: { "email": "user@gmail.com", "url": "...", "product_name": "...", "old_price": 29999, "new_price": 24990 }
    Sends a test price-drop email. Uses real product data if provided.
    """
    data  = request.get_json() or {}
    email = data.get('email', '').strip()
    if not email:
        return jsonify({'error': 'Email is required'}), 400

    # Use real product data if provided by frontend, else use demo data
    product_name = data.get('product_name', 'Test Alert – PriceTracker is working!')
    old_price    = float(data.get('old_price', 29999))
    new_price    = float(data.get('new_price', 24990))
    url          = data.get('url', '')

    # If no URL was passed, try to get the user's first tracked product URL from DB
    if not url:
        try:
            db = get_db()
            row = db.execute(
                'SELECT url, product_name, initial_price, current_price, store FROM trackers WHERE email = ? ORDER BY created_at DESC LIMIT 1',
                (email,)
            ).fetchone()
            db.close()
            if row:
                url          = row['url']
                product_name = row['product_name'] or product_name
                old_price    = row['initial_price'] or old_price
                new_price    = row['current_price'] or new_price
        except Exception:
            pass

    # Final fallback URL
    if not url:
        url = 'https://www.amazon.in'

    # Detect store from URL
    store = 'amazon'
    if 'flipkart' in url:
        store = 'flipkart'
    elif 'myntra' in url:
        store = 'myntra'
    elif 'ajio' in url:
        store = 'ajio'

    from services.email_service import send_price_drop_alert
    sent = send_price_drop_alert(
        to_email     = email,
        product_name = product_name,
        old_price    = old_price,
        new_price    = new_price,
        url          = url,
        store        = store
    )
    if sent:
        return jsonify({'success': True,  'message': f'Test email sent to {email}! Check your inbox.'})
    else:
        return jsonify({'success': False, 'error': 'Gmail send failed. Check GMAIL_USER and GMAIL_APP_PASSWORD in .env'}), 500


# ════════════════════════════════════════
# APP STARTUP
# ════════════════════════════════════════
if __name__ == '__main__':
    logger.info("Initialising PriceTracker...")
    init_db()

    # ── Warn if Gmail not configured (Fix 1) ──
    if not Config.GMAIL_USER or Config.GMAIL_USER == 'your-gmail@gmail.com':
        print("\n" + "="*60)
        print("⚠️  WARNING: Gmail not configured in backend/.env!")
        print("   Price drop alert emails will NOT be sent.")
        print("   Open backend/.env and set GMAIL_USER and GMAIL_APP_PASSWORD")
        print("="*60 + "\n")
    else:
        print(f"✅ Gmail configured: {Config.GMAIL_USER}")

    start_scheduler()
    logger.info("Starting Flask server on http://localhost:5000")
    logger.info("Open frontend/index.html in your browser")
    app.run(debug=True, port=5000, use_reloader=False)
