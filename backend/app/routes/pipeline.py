from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.engine import Connection

from app import db
from app.clock import today
from app.routes.deals import present, with_names
from app.rules import OPEN_STAGES, STAGES
from app.schemas import Pipeline

router = APIRouter(tags=["pipeline"])


def earliest_follow_up():
    """The earliest follow-up date not yet done, on activities logged against the deal."""
    a = db.activity
    return (
        select(func.min(a.c.follow_up_date))
        .where(a.c.deal_id == db.deal.c.id, a.c.done.is_(False), a.c.follow_up_date.is_not(None))
        .scalar_subquery()
    )


def column(stage: str, cards: list[dict]) -> dict:
    return {
        "stage": stage,
        "count": len(cards),
        "value_cents": sum(c["value_cents"] for c in cards),
        "expected_revenue_cents": sum(c["expected_revenue_cents"] for c in cards),
        "cards": cards,
    }


@router.get("/pipeline", response_model=Pipeline)
def read_pipeline(conn: Connection = Depends(db.get_conn)):
    query = with_names().add_columns(earliest_follow_up().label("follow_up_date")).order_by(db.deal.c.position, db.deal.c.id)
    deals = [present(r) for r in conn.execute(query).mappings()]
    columns = [column(s, [d for d in deals if d["stage"] == s]) for s in STAGES]
    open_columns = [c for c in columns if c["stage"] in OPEN_STAGES]
    totals = {
        "open_value_cents": sum(c["value_cents"] for c in open_columns),
        "expected_revenue_cents": sum(c["expected_revenue_cents"] for c in open_columns),
        "open_count": sum(c["count"] for c in open_columns),
        "open_value_by_stage": {c["stage"]: c["value_cents"] for c in open_columns},
    }
    return {"today": today(), "totals": totals, "columns": columns}
