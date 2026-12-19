"""Reading activities with the names the screens need."""

from sqlalchemy import select
from sqlalchemy.engine import Connection

from app import db

AUTOMATIC = ("stage_change", "status_change")

act, org = db.activity, db.organization


def with_names():
    return (
        select(act, org.c.name.label("organization_name"), db.contact.c.name.label("contact_name"), db.deal.c.name.label("deal_name"))
        .join(org, org.c.id == act.c.organization_id)
        .outerjoin(db.contact, db.contact.c.id == act.c.contact_id)
        .outerjoin(db.deal, db.deal.c.id == act.c.deal_id)
    )


def present(row) -> dict:
    d = dict(row)
    d["is_automatic"] = d["kind"] in AUTOMATIC
    return d


def newest_first(query):
    return query.order_by(act.c.occurred_at.desc(), act.c.id.desc())


def timeline(conn: Connection, *where) -> list[dict]:
    rows = conn.execute(newest_first(with_names().where(*where))).mappings()
    return [present(r) for r in rows]
