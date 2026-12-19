"""Moving a deal between stages and places: R7, R9, R10 and the ordering of cards."""

from sqlalchemy import insert, select
from sqlalchemy.engine import Connection

from app import clock, db
from app.rules import STAGE_LABEL, STAGE_PROBABILITY

deal, contact, activity = db.deal, db.contact, db.activity


def column_ids(conn: Connection, stage: str, without: int | None = None) -> list[int]:
    """Deal ids of a stage in position order, optionally leaving one out."""
    rows = conn.execute(select(deal.c.id).where(deal.c.stage == stage).order_by(deal.c.position, deal.c.id))
    return [i for i in rows.scalars() if i != without]


def renumber(conn: Connection, ids: list[int], stage: str) -> None:
    """Give the deals consecutive positions from 0, in the given order, in the given stage."""
    for position, deal_id in enumerate(ids):
        conn.execute(deal.update().where(deal.c.id == deal_id).values(stage=stage, position=position))


def log_entry(conn: Connection, kind: str, description: str, org_id: int, **target) -> None:
    conn.execute(insert(activity).values(
        kind=kind, description=description, organization_id=org_id, occurred_at=clock.at(clock.today()), **target))


def promote_contact(conn: Connection, contact_id: int) -> None:
    """R9: the main contact of a won deal becomes a customer, once."""
    person = conn.execute(select(contact).where(contact.c.id == contact_id)).mappings().one()
    if person["status"] != "customer":
        conn.execute(contact.update().where(contact.c.id == contact_id).values(status="customer"))
        log_entry(conn, "status_change", "Became a customer", person["organization_id"], contact_id=contact_id)


def create_won(conn: Connection, current: dict) -> None:
    """R9 for a deal created straight into Won. A past close date is kept, a later one becomes today."""
    conn.execute(deal.update().where(deal.c.id == current["id"]).values(close_date=min(current["close_date"], clock.today())))
    log_entry(conn, "stage_change", "Added as Won", current["organization_id"], deal_id=current["id"])
    promote_contact(conn, current["contact_id"])


def change_stage(conn: Connection, current: dict, stage: str) -> None:
    """R7, R9, R10: the probability, the Won rules and the timeline entry for a stage change."""
    note = f"Moved from {STAGE_LABEL[current['stage']]} to {STAGE_LABEL[stage]}"
    values = {"probability": STAGE_PROBABILITY[stage]}
    if stage == "won":
        values["close_date"] = clock.today()
        note += f" (expected close was {current['close_date'].isoformat()})"
    conn.execute(deal.update().where(deal.c.id == current["id"]).values(**values))
    log_entry(conn, "stage_change", note, current["organization_id"], deal_id=current["id"])
    if stage == "won":
        promote_contact(conn, current["contact_id"])


def move_deal(conn: Connection, current: dict, stage: str, index: int) -> None:
    """Put a deal at `index` in `stage`, counting after the deal is taken out of its old place."""
    source = column_ids(conn, current["stage"], without=current["id"])
    target = source if stage == current["stage"] else column_ids(conn, stage)
    target.insert(max(0, min(index, len(target))), current["id"])
    if stage != current["stage"]:
        renumber(conn, source, current["stage"])
        change_stage(conn, current, stage)
    renumber(conn, target, stage)
