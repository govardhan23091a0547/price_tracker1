"""
services/email_service.py
Sends price drop alert emails using Gmail SMTP (free).
Uses Python's built-in smtplib — no paid API needed.

Setup required:
1. Use a Gmail account
2. Enable 2-Factor Authentication on the Gmail account
3. Generate an "App Password" at: https://myaccount.google.com/apppasswords
4. Put the App Password in your .env file as GMAIL_APP_PASSWORD
"""

import smtplib
import ssl
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from utils.config import Config
import logging

logger = logging.getLogger(__name__)


def send_otp_email(to_email: str, otp: str) -> bool:
    """
    Sends a 6-digit OTP to the user's email for login verification.
    """
    if not Config.GMAIL_USER or not Config.GMAIL_APP_PASSWORD:
        logger.warning("Gmail credentials not configured. Skipping OTP email.")
        return False

    subject = f"🔐 Your PriceTracker Login Code: {otp}"

    html_body = f"""
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#f1f3f6;font-family:'Roboto',Arial,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" bgcolor="#f1f3f6">
        <tr><td align="center" style="padding:30px 0;">
          <table width="520" cellpadding="0" cellspacing="0" bgcolor="#ffffff"
                 style="border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.1);">

            <!-- HEADER -->
            <tr>
              <td bgcolor="#2874f0" style="padding:24px 32px;text-align:center;">
                <p style="margin:0;font-size:22px;font-weight:900;color:white;">
                  ⚡ PriceTracker<span style="background:#ff9900;color:#111;font-size:10px;
                  font-weight:700;padding:2px 6px;border-radius:4px;margin-left:4px;">.in</span>
                </p>
                <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.8);">
                  Your Login Verification Code
                </p>
              </td>
            </tr>

            <!-- OTP BOX -->
            <tr>
              <td style="padding:40px 32px;text-align:center;">
                <p style="margin:0 0 8px;font-size:14px;color:#878787;">
                  Use this code to sign in to PriceTracker
                </p>
                <div style="background:#f1f3f6;border:2px dashed #2874f0;border-radius:12px;
                            padding:24px;display:inline-block;margin:16px 0;">
                  <p style="margin:0;font-size:48px;font-weight:900;letter-spacing:12px;
                             color:#2874f0;font-family:monospace;">
                    {otp}
                  </p>
                </div>
                <p style="margin:8px 0 0;font-size:13px;color:#ff6b35;font-weight:600;">
                  ⏰ This code expires in 10 minutes
                </p>
              </td>
            </tr>

            <!-- SECURITY NOTE -->
            <tr>
              <td style="padding:0 32px 32px;">
                <div style="background:#fff3e0;border:1px solid #ffe082;border-radius:8px;padding:14px;">
                  <p style="margin:0;font-size:13px;color:#6d4c00;line-height:1.6;">
                    🔒 <strong>Security tip:</strong> PriceTracker will never ask for your password.
                    If you did not request this code, ignore this email.
                  </p>
                </div>
              </td>
            </tr>

            <!-- FOOTER -->
            <tr>
              <td bgcolor="#232f3e" style="padding:16px 32px;text-align:center;">
                <p style="margin:0;font-size:11px;color:#888;">
                  © PriceTracker.in · This is an automated email, do not reply.
                </p>
              </td>
            </tr>
          </table>
        </td></tr>
      </table>
    </body>
    </html>
    """

    text_body = f"""
PriceTracker – Your Login Code

Your OTP is: {otp}

This code expires in 10 minutes.
If you did not request this, ignore this email.
    """.strip()

    msg = MIMEMultipart('alternative')
    msg['Subject'] = subject
    msg['From']    = f"PriceTracker.in <{Config.GMAIL_USER}>"
    msg['To']      = to_email
    msg.attach(MIMEText(text_body, 'plain'))
    msg.attach(MIMEText(html_body, 'html'))

    try:
        context = ssl.create_default_context()
        with smtplib.SMTP_SSL('smtp.gmail.com', 465, context=context) as server:
            server.login(Config.GMAIL_USER, Config.GMAIL_APP_PASSWORD)
            server.sendmail(Config.GMAIL_USER, to_email, msg.as_string())
        logger.info(f"OTP email sent to {to_email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send OTP to {to_email}: {e}")
        return False


def send_price_drop_alert(
    to_email: str,
    product_name: str,
    old_price: float,
    new_price: float,
    url: str,
    store: str
) -> bool:
    """
    Sends a price drop alert email to the user.

    Returns True if sent successfully, False otherwise.
    """
    if not Config.GMAIL_USER or not Config.GMAIL_APP_PASSWORD:
        logger.warning("Gmail credentials not configured. Skipping email.")
        return False

    drop_amount = old_price - new_price
    drop_pct    = round((drop_amount / old_price) * 100, 1)
    store_name  = store.capitalize()

    subject = f"🔔 Price Drop! {product_name[:50]} – Now ₹{new_price:,.0f}"

    # ── HTML email body ──
    html_body = f"""
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8"/>
      <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    </head>
    <body style="margin:0;padding:0;background:#f1f3f6;font-family:'Roboto',Arial,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" bgcolor="#f1f3f6">
        <tr><td align="center" style="padding:30px 0;">
          <table width="600" cellpadding="0" cellspacing="0" bgcolor="#ffffff"
                 style="border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.1);">

            <!-- HEADER -->
            <tr>
              <td bgcolor="#2874f0" style="padding:24px 32px;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td>
                      <p style="margin:0;font-size:22px;font-weight:900;color:white;letter-spacing:-0.5px;">
                        ⚡ PriceTracker<span style="background:#ff9900;color:#111;font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;margin-left:4px;">.in</span>
                      </p>
                    </td>
                    <td align="right">
                      <span style="background:rgba(255,255,255,0.2);color:white;font-size:12px;
                                   padding:4px 12px;border-radius:20px;font-weight:600;">
                        🔔 Price Alert
                      </span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- PRICE DROP BANNER -->
            <tr>
              <td bgcolor="#e8f5e9" style="padding:20px 32px;border-bottom:1px solid #c8e6c9;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td>
                      <p style="margin:0 0 4px;font-size:13px;color:#388e3c;font-weight:600;
                                 text-transform:uppercase;letter-spacing:1px;">
                        ✅ Price Drop Detected on {store_name}
                      </p>
                      <p style="margin:0;font-size:24px;font-weight:900;color:#2e7d32;">
                        ↓ {drop_pct}% Off — Save ₹{drop_amount:,.0f}
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- PRODUCT INFO -->
            <tr>
              <td style="padding:24px 32px;">
                <p style="margin:0 0 6px;font-size:13px;color:#878787;font-weight:600;
                           text-transform:uppercase;letter-spacing:1px;">
                  Product
                </p>
                <p style="margin:0 0 24px;font-size:18px;font-weight:700;color:#212121;
                           line-height:1.4;">
                  {product_name}
                </p>

                <!-- PRICE COMPARISON TABLE -->
                <table width="100%" cellpadding="0" cellspacing="0"
                       style="border:1px solid #e0e0e0;border-radius:8px;overflow:hidden;">
                  <tr>
                    <td width="50%" style="padding:20px;border-right:1px solid #e0e0e0;
                                            background:#fff3e0;text-align:center;">
                      <p style="margin:0 0 4px;font-size:11px;color:#e65100;font-weight:700;
                                 text-transform:uppercase;letter-spacing:1px;">Old Price</p>
                      <p style="margin:0;font-size:22px;font-weight:700;
                                 text-decoration:line-through;color:#9e9e9e;">
                        ₹{old_price:,.0f}
                      </p>
                    </td>
                    <td width="50%" style="padding:20px;background:#e8f5e9;text-align:center;">
                      <p style="margin:0 0 4px;font-size:11px;color:#2e7d32;font-weight:700;
                                 text-transform:uppercase;letter-spacing:1px;">New Price 🎉</p>
                      <p style="margin:0;font-size:28px;font-weight:900;color:#1b5e20;">
                        ₹{new_price:,.0f}
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- CTA BUTTON -->
            <tr>
              <td style="padding:8px 32px 32px;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td align="center">
                      <a href="{url}"
                         style="display:inline-block;background:#2874f0;color:white;
                                text-decoration:none;padding:16px 48px;border-radius:6px;
                                font-size:16px;font-weight:700;
                                box-shadow:0 3px 12px rgba(40,116,240,0.35);">
                        Buy Now on {store_name} →
                      </a>
                    </td>
                  </tr>
                  <tr>
                    <td align="center" style="padding-top:12px;">
                      <p style="margin:0;font-size:12px;color:#878787;">
                        Prices can change at any time. Buy quickly while the deal lasts!
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- FOOTER -->
            <tr>
              <td bgcolor="#232f3e" style="padding:20px 32px;">
                <p style="margin:0 0 8px;font-size:12px;color:#aaa;text-align:center;">
                  You received this alert because you're tracking this product on PriceTracker.in
                </p>
                <p style="margin:0;font-size:11px;color:#666;text-align:center;">
                  PriceTracker.in is not affiliated with Amazon, Flipkart, Myntra, or AJIO.
                  Prices are fetched automatically and may vary.
                </p>
              </td>
            </tr>

          </table>
        </td></tr>
      </table>
    </body>
    </html>
    """

    # Plain text fallback
    text_body = f"""
PriceTracker – Price Drop Alert!

Product: {product_name}
Store: {store_name}

Old Price: ₹{old_price:,.0f}
New Price: ₹{new_price:,.0f}
You Save:  ₹{drop_amount:,.0f} ({drop_pct}% off)

Buy now: {url}

---
You received this because you're tracking this product on PriceTracker.in
    """.strip()

    # Build email
    msg = MIMEMultipart('alternative')
    msg['Subject'] = subject
    msg['From']    = f"PriceTracker.in <{Config.GMAIL_USER}>"
    msg['To']      = to_email

    msg.attach(MIMEText(text_body, 'plain'))
    msg.attach(MIMEText(html_body, 'html'))

    # Send via Gmail SMTP
    try:
        context = ssl.create_default_context()
        with smtplib.SMTP_SSL('smtp.gmail.com', 465, context=context) as server:
            server.login(Config.GMAIL_USER, Config.GMAIL_APP_PASSWORD)
            server.sendmail(Config.GMAIL_USER, to_email, msg.as_string())

        logger.info(f"Alert email sent to {to_email} for: {product_name[:50]}")
        return True

    except smtplib.SMTPAuthenticationError:
        logger.error(
            "Gmail authentication failed! "
            "Make sure GMAIL_APP_PASSWORD is set correctly in .env\n"
            "Guide: https://support.google.com/accounts/answer/185833"
        )
        return False
    except Exception as e:
        logger.error(f"Failed to send email to {to_email}: {e}")
        return False
