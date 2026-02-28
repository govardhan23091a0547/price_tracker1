"""
models/database.py
SQLite database setup.
Creates two tables:
  - trackers:      stores each URL + email combination being tracked
  - price_history: logs every price reading over time

SQLite is file-based — no server installation needed.
The database file is saved to ../data/products.db
"""

import sqlite3
import os
import logging

logger = logging.getLogger(__name__)

# Path to the database file (relative to backend/)
DB_PATH = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'products.db')


def get_db() -> sqlite3.Connection:
    """
    Opens and returns a connection to the SQLite database.
    Always call db.close() when done (or use a with-block).
    """
    # Ensure the data/ directory exists
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row   # Lets us access columns by name: row['price']
    conn.execute('PRAGMA journal_mode=WAL')  # Better performance for concurrent reads
    return conn


def init_db():
    """
    Creates all tables if they don't already exist.
    Safe to call multiple times — uses IF NOT EXISTS.
    """
    logger.info(f"Initialising database at: {os.path.abspath(DB_PATH)}")
    db = get_db()
    try:
        db.executescript('''
            -- Users table: registered accounts
            CREATE TABLE IF NOT EXISTS users (
                id           INTEGER  PRIMARY KEY AUTOINCREMENT,
                email        TEXT     NOT NULL UNIQUE,
                name         TEXT,
                is_verified  INTEGER  DEFAULT 0,
                created_at   TEXT     NOT NULL,
                last_login   TEXT
            );

            -- OTP table: one-time passwords for email login
            CREATE TABLE IF NOT EXISTS otp_tokens (
                id          INTEGER  PRIMARY KEY AUTOINCREMENT,
                email       TEXT     NOT NULL,
                otp         TEXT     NOT NULL,
                purpose     TEXT     NOT NULL DEFAULT 'login',
                created_at  TEXT     NOT NULL,
                expires_at  TEXT     NOT NULL,
                is_used     INTEGER  DEFAULT 0
            );

            -- Trackers table: one row per URL + email pair
            CREATE TABLE IF NOT EXISTS trackers (
                id             INTEGER  PRIMARY KEY AUTOINCREMENT,
                url            TEXT     NOT NULL,
                email          TEXT     NOT NULL,
                store          TEXT     NOT NULL,
                product_name   TEXT,
                initial_price  REAL,
                current_price  REAL,
                target_price   REAL     DEFAULT 0,
                is_active      INTEGER  DEFAULT 1,
                created_at     TEXT     NOT NULL,
                last_checked   TEXT
            );

            -- Price history table: every price reading
            CREATE TABLE IF NOT EXISTS price_history (
                id           INTEGER  PRIMARY KEY AUTOINCREMENT,
                tracker_id   INTEGER  NOT NULL,
                price        REAL     NOT NULL,
                recorded_at  TEXT     NOT NULL,
                FOREIGN KEY (tracker_id) REFERENCES trackers(id) ON DELETE CASCADE
            );

            -- Indexes for faster queries
            CREATE INDEX IF NOT EXISTS idx_users_email      ON users(email);
            CREATE INDEX IF NOT EXISTS idx_otp_email        ON otp_tokens(email);
            CREATE INDEX IF NOT EXISTS idx_trackers_email   ON trackers(email);
            CREATE INDEX IF NOT EXISTS idx_trackers_url     ON trackers(url);
            CREATE INDEX IF NOT EXISTS idx_history_tracker  ON price_history(tracker_id);
        ''')
        db.commit()
        logger.info("✅ Database tables ready.")
    except Exception as e:
        logger.error(f"Database init failed: {e}")
        raise
    finally:
        db.close()
