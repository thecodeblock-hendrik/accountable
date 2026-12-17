"""The figures behind GET /dashboard (D1 to D8). All dates come from clock.py."""

from datetime import date, timedelta

from sqlalchemy import func, select
from sqlalchemy.engine import Connection
from sqlalchemy.orm import aliased

from app import db
from app.activity_queries import newest_first, present, with_names
from app.rules import OPEN_STAGES, expected_revenue_cents

deal, act = db.deal, db.activity
FUNNEL = ["new", "qualified", "proposal", "negotiation", "won"]


def month_start(day: date, back: int = 0) -> date:
    """The first day of the month, `back` months before the one containing `day`."""
    index = day.year * 12 + day.month - 1 - back
    return date(index // 12, index % 12 + 1, 1)


def monthly_wins(conn: Connection, today: date) -> list[dict]:
    """24 months ending with the current one, oldest first, with zeros for empty months (D7)."""
    first = month_start(today, 23)
    rows = conn.execute(
        select(deal.c.close_date, deal.c.value_cents).where(deal.c.stage == "won", deal.c.close_date >= first)
    )
    months = {month_start(today, 23 - i): [0, 0] for i in range(24)}
    for close_date, value in rows:
        slot = months.get(month_start(close_date))
        if slot is not None:
            slot[0] += 1
            slot[1] += value
    return [{"month": m.isoformat()[:7], "deals_won": w[0], "revenue_won_cents": w[1]} for m, w in months.items()]


def tiles(conn: Connection, months: list[dict], today: date) -> dict:
    open_deals = conn.execute(select(deal.c.value_cents, deal.c.probability).where(deal.c.stage.in_(OPEN_STAGES))).all()
    last, before = months[12:], months[:12]
    return {
        "open_value_cents": sum(v for v, _ in open_deals),
        "open_count": len(open_deals),
        "expected_revenue_cents": sum(expected_revenue_cents(v, p) for v, p in open_deals),
        "deals_won": sum(m["deals_won"] for m in last),
        "revenue_won_cents": sum(m["revenue_won_cents"] for m in last),
        "previous_deals_won": sum(m["deals_won"] for m in before),
        "previous_revenue_won_cents": sum(m["revenue_won_cents"] for m in before),
        "overdue_follow_ups": conn.execute(
            select(func.count()).select_from(act).where(*undone(), act.c.follow_up_date < today)
        ).scalar_one(),
    }


def funnel(conn: Connection) -> list[dict]:
    """For each stage, the deals at that stage or later. Lost deals are left out (D4)."""
    rows = conn.execute(select(deal.c.stage, func.count(), func.sum(deal.c.value_cents)).where(deal.c.stage != "lost").group_by(deal.c.stage))
    by_stage = {stage: (count, value) for stage, count, value in rows}
    result = []
    for i, stage in enumerate(FUNNEL):
        later = [by_stage.get(s, (0, 0)) for s in FUNNEL[i:]]
        result.append({"stage": stage, "count": sum(c for c, _ in later), "value_cents": sum(v for _, v in later)})
    return result


def undone():
    return (act.c.follow_up_date.is_not(None), act.c.done.is_(False))


def follow_ups(conn: Connection, today: date) -> dict:
    """Undone follow-ups that are overdue or due within 14 days, earliest first, in three groups (D5)."""
    owner = aliased(db.contact)
    deal_contact = aliased(db.contact)
    query = (
        select(
            act.c.id, act.c.kind, act.c.description, act.c.follow_up_date, act.c.contact_id, act.c.deal_id,
            db.organization.c.name.label("organization_name"),
            db.deal.c.name.label("deal_name"), owner.c.name.label("own_contact_name"), deal_contact.c.name.label("deal_contact_name"),
        )
        .join(db.organization, db.organization.c.id == act.c.organization_id)
        .outerjoin(db.deal, db.deal.c.id == act.c.deal_id)
        .outerjoin(owner, owner.c.id == act.c.contact_id)
        .outerjoin(deal_contact, deal_contact.c.id == db.deal.c.contact_id)
        .where(*undone(), act.c.follow_up_date <= today + timedelta(days=14))
        .order_by(act.c.follow_up_date, act.c.id)
    )
    groups = {"overdue": [], "today": [], "next_14_days": []}
    for r in conn.execute(query).mappings():
        item = {
            "id": r["id"], "kind": r["kind"], "description": r["description"], "follow_up_date": r["follow_up_date"],
            "subject_kind": "deal" if r["deal_id"] else "contact", "subject_id": r["deal_id"] or r["contact_id"],
            "subject_name": r["deal_name"] or r["own_contact_name"],
            "contact_name": r["deal_contact_name"] or r["own_contact_name"], "organization_name": r["organization_name"],
        }
        key = "overdue" if r["follow_up_date"] < today else "today" if r["follow_up_date"] == today else "next_14_days"
        groups[key].append(item)
    return groups


def recent_activity(conn: Connection) -> list[dict]:
    return [present(r) for r in conn.execute(newest_first(with_names()).limit(10)).mappings()]


def needs_attention(conn: Connection, today: date) -> dict:
    """Open deals past their close date, and open deals closing within 30 days (D8)."""
    query = (
        select(deal.c.id, deal.c.name, deal.c.value_cents, deal.c.close_date, db.contact.c.name.label("contact_name"))
        .join(db.contact, db.contact.c.id == deal.c.contact_id)
        .where(deal.c.stage.in_(OPEN_STAGES), deal.c.close_date <= today + timedelta(days=30))
        .order_by(deal.c.close_date, deal.c.id)
    )
    late, soon = [], []
    for r in conn.execute(query).mappings():
        item = dict(r)
        item["days"] = abs((r["close_date"] - today).days)
        (late if r["close_date"] < today else soon).append(item)
    return {"late": late, "closing_soon": soon}


def dashboard(conn: Connection, today: date) -> dict:
    months = monthly_wins(conn, today)
    return {
        "today": today,
        "tiles": tiles(conn, months, today),
        "months": months,
        "funnel": funnel(conn),
        "follow_ups": follow_ups(conn, today),
        "recent_activity": recent_activity(conn),
        "needs_attention": needs_attention(conn, today),
    }
