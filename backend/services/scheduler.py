"""
services/scheduler.py
Runs price checks automatically every 6 hours using APScheduler.
Think of this as an alarm clock that wakes up and runs check_all_trackers().
"""

from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger
import logging

logger = logging.getLogger(__name__)

# Global scheduler instance
scheduler = BackgroundScheduler()


def _run_price_check():
    """
    This is the function the scheduler calls every 6 hours.
    We import inside the function to avoid circular imports.
    """
    logger.info("⏰ Scheduled price check starting...")
    try:
        from services.tracker import check_all_trackers
        check_all_trackers()
    except Exception as e:
        logger.error(f"Scheduled check failed: {e}")


def start_scheduler():
    """
    Starts the background scheduler.
    Call this once when the Flask app starts.
    """
    if scheduler.running:
        logger.info("Scheduler is already running.")
        return

    # Schedule: run every 6 hours
    scheduler.add_job(
        func=_run_price_check,
        trigger=IntervalTrigger(hours=6),
        id='price_check',
        name='Check all tracked prices every 6 hours',
        replace_existing=True,
        misfire_grace_time=300  # If missed, allow 5 min grace period
    )

    scheduler.start()
    logger.info("✅ Scheduler started — price checks every 6 hours.")


def stop_scheduler():
    """Gracefully shuts down the scheduler."""
    if scheduler.running:
        scheduler.shutdown()
        logger.info("Scheduler stopped.")


def run_price_check_now():
    """
    Manually trigger a price check immediately.
    Useful for testing without waiting 6 hours.
    Call: POST /api/check-now
    """
    logger.info("Manual price check triggered.")
    _run_price_check()
