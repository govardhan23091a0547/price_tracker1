"""
utils/config.py
Loads all configuration from the .env file.
This keeps secrets (passwords, keys) out of your code.
"""

import os
from dotenv import load_dotenv

# Load .env file from the backend/ directory
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '..', '.env'))


class Config:
    """
    Application configuration.
    All values are read from the .env file.
    Defaults are provided for non-sensitive settings.
    """

    # ── Flask Settings ──
    SECRET_KEY  = os.getenv('SECRET_KEY', 'pricetracker-dev-key-change-in-production')
    DEBUG       = os.getenv('DEBUG', 'True').lower() == 'true'
    PORT        = int(os.getenv('PORT', 5000))

    # ── Gmail SMTP Settings ──
    # Instructions to get these:
    # 1. Go to Gmail → Settings → Security → 2-Step Verification → ON
    # 2. Go to: https://myaccount.google.com/apppasswords
    # 3. Create an App Password for "Mail" / "Windows Computer"
    # 4. Copy the 16-character password into .env
    GMAIL_USER          = os.getenv('GMAIL_USER', '')
    GMAIL_APP_PASSWORD  = os.getenv('GMAIL_APP_PASSWORD', '')

    # ── Scraper Settings ──
    CHECK_INTERVAL_HOURS = int(os.getenv('CHECK_INTERVAL_HOURS', 6))
    REQUEST_TIMEOUT      = int(os.getenv('REQUEST_TIMEOUT', 15))
    MIN_DELAY_BETWEEN_REQUESTS = float(os.getenv('MIN_DELAY_BETWEEN_REQUESTS', 1.5))
    MAX_DELAY_BETWEEN_REQUESTS = float(os.getenv('MAX_DELAY_BETWEEN_REQUESTS', 3.5))

    # ── Database ──
    DB_PATH = os.getenv('DB_PATH', '../data/products.db')

    @classmethod
    def validate(cls):
        """Check that required settings are present."""
        missing = []
        if not cls.GMAIL_USER:
            missing.append('GMAIL_USER')
        if not cls.GMAIL_APP_PASSWORD:
            missing.append('GMAIL_APP_PASSWORD')
        if missing:
            print(f"⚠️  WARNING: Missing .env settings: {', '.join(missing)}")
            print("   Email alerts will NOT work until these are set.")
            print("   See backend/.env for instructions.")
        return len(missing) == 0
