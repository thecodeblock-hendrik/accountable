from fastapi import APIRouter, Depends
from sqlalchemy.engine import Connection

from app import db
from app.clock import today
from app.impact import count_where
from app.rules import OPEN_STAGES

router = APIRouter(tags=["counts"])


@router.get("/counts")
def counts(conn: Connection = Depends(db.get_conn)) -> dict:
    """Records per section, open deals and overdue follow-ups, for the sidebar (G10)."""
    act = db.activity
    return {
        "organizations": count_where(conn, db.organization),
        "contacts": count_where(conn, db.contact),
        "deals": count_where(conn, db.deal),
        "open_deals": count_where(conn, db.deal, db.deal.c.stage.in_(OPEN_STAGES)),
        "overdue_follow_ups": count_where(conn, act, act.c.follow_up_date.is_not(None), act.c.done.is_(False), act.c.follow_up_date < today()),
    }
