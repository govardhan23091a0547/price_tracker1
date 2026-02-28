"""
services/auth_service.py
Handles user registration and email-based OTP login.

How it works:
1. User enters their email on the login page
2. We generate a 6-digit OTP and email it to them
3. User enters the OTP in the app
4. If OTP matches and is not expired → user is logged in
5. We return a session token the frontend stores in localStorage

No password needed — just email + OTP (like most modern apps).
"""

import random
import string
import hashlib
import secrets
from datetime import datetime, timedelta
from models.database import get_db
from services.email_service import send_otp_email
from utils.helpers import is_valid_email
import logging

logger = logging.getLogger(__name__)

OTP_EXPIRY_MINUTES = 10   # OTP valid for 10 minutes
SESSION_EXPIRY_DAYS = 7   # Stay logged in for 7 days


# ════════════════════════════════════════
# STEP 1: SEND OTP TO EMAIL
# ════════════════════════════════════════
def request_otp(email: str) -> dict:
    """
    Generates a 6-digit OTP and emails it to the user.
    Creates the user account if it doesn't exist yet.
    """
    email = email.strip().lower()

    if not is_valid_email(email):
        return {'success': False, 'error': 'Please enter a valid email address'}

    db = get_db()
    try:
        # Create user if they don't exist yet (auto-register)
        existing = db.execute('SELECT id FROM users WHERE email = ?', (email,)).fetchone()
        if not existing:
            db.execute(
                'INSERT INTO users (email, is_verified, created_at) VALUES (?, 0, ?)',
                (email, datetime.now().isoformat())
            )
            db.commit()
            logger.info(f"New user registered: {email}")

        # Invalidate any previous unused OTPs for this email
        db.execute(
            'UPDATE otp_tokens SET is_used = 1 WHERE email = ? AND is_used = 0',
            (email,)
        )

        # Generate a 6-digit OTP
        otp = ''.join(random.choices(string.digits, k=6))
        expires_at = (datetime.now() + timedelta(minutes=OTP_EXPIRY_MINUTES)).isoformat()

        db.execute(
            '''INSERT INTO otp_tokens (email, otp, purpose, created_at, expires_at, is_used)
               VALUES (?, ?, 'login', ?, ?, 0)''',
            (email, otp, datetime.now().isoformat(), expires_at)
        )
        db.commit()

        # Send OTP email
        sent = send_otp_email(email, otp)
        if not sent:
            return {
                'success': False,
                'error': 'Failed to send OTP email. Check your .env Gmail settings.'
            }

        logger.info(f"OTP sent to {email}")
        return {
            'success': True,
            'message': f'A 6-digit OTP has been sent to {email}. Valid for {OTP_EXPIRY_MINUTES} minutes.'
        }

    except Exception as e:
        logger.error(f"Error in request_otp: {e}")
        return {'success': False, 'error': str(e)}
    finally:
        db.close()


# ════════════════════════════════════════
# STEP 2: VERIFY OTP AND LOG IN
# ════════════════════════════════════════
def verify_otp(email: str, otp: str) -> dict:
    """
    Verifies the OTP entered by the user.
    If correct and not expired → marks user as verified and returns session token.
    """
    email = email.strip().lower()
    otp   = otp.strip()

    if not email or not otp:
        return {'success': False, 'error': 'Email and OTP are required'}

    db = get_db()
    try:
        # Find the latest unused OTP for this email
        row = db.execute(
            '''SELECT * FROM otp_tokens
               WHERE email = ? AND is_used = 0
               ORDER BY created_at DESC LIMIT 1''',
            (email,)
        ).fetchone()

        if not row:
            return {'success': False, 'error': 'No OTP found. Please request a new one.'}

        # Check expiry
        expires_at = datetime.fromisoformat(row['expires_at'])
        if datetime.now() > expires_at:
            return {'success': False, 'error': f'OTP expired. Please request a new one.'}

        # Check OTP matches
        if row['otp'] != otp:
            return {'success': False, 'error': 'Incorrect OTP. Please try again.'}

        # ✅ OTP is correct — mark it as used
        db.execute('UPDATE otp_tokens SET is_used = 1 WHERE id = ?', (row['id'],))

        # Mark user as verified and update last login
        db.execute(
            'UPDATE users SET is_verified = 1, last_login = ? WHERE email = ?',
            (datetime.now().isoformat(), email)
        )
        db.commit()

        # Get user info
        user = db.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()

        # Generate a session token (random secure string)
        session_token = secrets.token_urlsafe(32)

        logger.info(f"User logged in: {email}")
        return {
            'success': True,
            'message': 'Login successful!',
            'session_token': session_token,
            'user': {
                'id':    user['id'],
                'email': user['email'],
                'name':  user['name'] or email.split('@')[0].capitalize()
            }
        }

    except Exception as e:
        logger.error(f"Error in verify_otp: {e}")
        return {'success': False, 'error': str(e)}
    finally:
        db.close()


# ════════════════════════════════════════
# UPDATE USER PROFILE (name)
# ════════════════════════════════════════
def update_user_name(email: str, name: str) -> dict:
    """Updates the display name for a user."""
    db = get_db()
    try:
        db.execute('UPDATE users SET name = ? WHERE email = ?', (name.strip(), email))
        db.commit()
        return {'success': True, 'message': 'Name updated'}
    except Exception as e:
        return {'success': False, 'error': str(e)}
    finally:
        db.close()


# ════════════════════════════════════════
# GET USER INFO
# ════════════════════════════════════════
def get_user(email: str) -> dict:
    """Returns user info by email."""
    db = get_db()
    try:
        user = db.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
        if not user:
            return {'success': False, 'error': 'User not found'}
        return {
            'success': True,
            'user': {
                'id':          user['id'],
                'email':       user['email'],
                'name':        user['name'] or user['email'].split('@')[0].capitalize(),
                'is_verified': bool(user['is_verified']),
                'created_at':  user['created_at'],
                'last_login':  user['last_login']
            }
        }
    except Exception as e:
        return {'success': False, 'error': str(e)}
    finally:
        db.close()
