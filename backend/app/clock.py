"""The one place that knows today's date."""

import os
from datetime import date, datetime


def today() -> date:
    """Today's local date, or ACCOUNTABLE_TODAY (YYYY-MM-DD) when set."""
    fixed = os.environ.get("ACCOUNTABLE_TODAY")
    return date.fromisoformat(fixed) if fixed else date.today()


def at(day: date) -> datetime:
    """A timestamp on the given day, at the current time of day, so entries sort in the order they happen."""
    return datetime.combine(day, datetime.now().time().replace(microsecond=0))
