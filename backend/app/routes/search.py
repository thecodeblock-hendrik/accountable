from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.engine import Connection

from app import db

router = APIRouter(tags=["search"])
LIMIT = 5


def hits(conn: Connection, query) -> list[dict]:
    return [dict(r) for r in conn.execute(query.limit(LIMIT)).mappings()]


@router.get("/search")
def search(q: str = "", conn: Connection = Depends(db.get_conn)) -> dict:
    """Up to 5 organizations, contacts and deals whose name contains the text, ignoring case (G8)."""
    text = q.strip()
    if not text:
        return {"organizations": [], "contacts": [], "deals": []}
    org, contact, deal = db.organization, db.contact, db.deal
    return {
        "organizations": hits(conn, select(org.c.id, org.c.name, org.c.industry.label("detail")).where(org.c.name.icontains(text, autoescape=True)).order_by(org.c.name)),
        "contacts": hits(conn, select(contact.c.id, contact.c.name, org.c.name.label("detail")).join(org, org.c.id == contact.c.organization_id).where(contact.c.name.icontains(text, autoescape=True)).order_by(contact.c.name)),
        "deals": hits(conn, select(deal.c.id, deal.c.name, org.c.name.label("detail")).join(org, org.c.id == deal.c.organization_id).where(deal.c.name.icontains(text, autoescape=True)).order_by(deal.c.name)),
    }
