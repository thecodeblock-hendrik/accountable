from fastapi import APIRouter, HTTPException
from sqlalchemy import func, insert, select
from sqlalchemy.engine import Connection

from app import db
from app.clock import today
from app.impact import deal_impact
from app.lookup import get_or_404
from app.rules import STAGE_PROBABILITY, expected_revenue_cents, is_late
from app.moves import column_ids, create_won, move_deal
from app.schemas import DealIn, DealOut, MoveIn

router = APIRouter(prefix="/deals", tags=["deals"])

deal, contact, org = db.deal, db.contact, db.organization


def with_names():
    return (
        select(deal, org.c.name.label("organization_name"), contact.c.name.label("contact_name"))
        .join(org, org.c.id == deal.c.organization_id)
        .join(contact, contact.c.id == deal.c.contact_id)
    )


def present(row) -> dict:
    """Add the figures the backend computes: expected revenue and the late flag."""
    d = dict(row)
    d["expected_revenue_cents"] = expected_revenue_cents(d["value_cents"], d["probability"])
    d["is_late"] = is_late(d["stage"], d["close_date"], today())
    return d


def load(conn: Connection, deal_id: int) -> dict:
    row = conn.execute(with_names().where(deal.c.id == deal_id)).mappings().first()
    if row is None:
        raise HTTPException(404, "Deal not found.")
    return present(row)


def check_parties(conn: Connection, org_id: int, contact_id: int) -> None:
    """R5: the organization exists and the main contact belongs to it."""
    organization = conn.execute(select(org).where(org.c.id == org_id)).mappings().first()
    if organization is None:
        raise HTTPException(422, "Choose an organization.")
    person = conn.execute(select(contact).where(contact.c.id == contact_id)).mappings().first()
    if person is None:
        raise HTTPException(422, "Choose a main contact.")
    if person["organization_id"] != org_id:
        raise HTTPException(422, f"{person['name']} doesn't work at {organization['name']}. Pick a contact from that organization.")


def next_position(conn: Connection, stage: str) -> int:
    top = conn.execute(select(func.max(deal.c.position)).where(deal.c.stage == stage)).scalar_one()
    return 0 if top is None else top + 1


@router.get("", response_model=list[DealOut])
def list_deals(contact_id: int | None = None, conn: Connection = db.CONN):
    query = with_names().order_by(deal.c.close_date, deal.c.id)
    if contact_id is not None:
        query = query.where(deal.c.contact_id == contact_id)
    return [present(r) for r in conn.execute(query).mappings()]


@router.post("", response_model=DealOut, status_code=201)
def create_deal(body: DealIn, conn: Connection = db.CONN):
    check_parties(conn, body.organization_id, body.contact_id)
    values = body.model_dump()
    if values["probability"] is None:
        values["probability"] = STAGE_PROBABILITY[body.stage]
    values["position"] = next_position(conn, body.stage)
    new_id = conn.execute(insert(deal).values(**values)).inserted_primary_key[0]
    if body.stage == "won":
        create_won(conn, {**values, "id": new_id})
    return load(conn, new_id)


@router.get("/{deal_id}", response_model=DealOut)
def read_deal(deal_id: int, conn: Connection = db.CONN):
    return load(conn, deal_id)


@router.put("/{deal_id}", response_model=DealOut)
def update_deal(deal_id: int, body: DealIn, conn: Connection = db.CONN):
    current = get_or_404(conn, deal, deal_id, "Deal")
    check_parties(conn, body.organization_id, body.contact_id)
    values = body.model_dump(exclude={"stage", "probability"})
    values["probability"] = current["probability"] if body.probability is None else body.probability
    conn.execute(deal.update().where(deal.c.id == deal_id).values(**values))
    if body.stage != current["stage"]:
        hand_set = body.probability is not None and body.probability != current["probability"]
        # The stage change records the close date expected before this edit (R9).
        current = {**get_or_404(conn, deal, deal_id, "Deal"), "close_date": current["close_date"]}
        move_deal(conn, current, body.stage, len(column_ids(conn, body.stage)))
        if hand_set:
            conn.execute(deal.update().where(deal.c.id == deal_id).values(probability=body.probability))
    return load(conn, deal_id)


@router.post("/{deal_id}/move", response_model=DealOut)
def move(deal_id: int, body: MoveIn, conn: Connection = db.CONN):
    current = get_or_404(conn, deal, deal_id, "Deal")
    move_deal(conn, current, body.stage, body.index)
    return load(conn, deal_id)


@router.delete("/{deal_id}", status_code=204)
def delete_deal(deal_id: int, conn: Connection = db.CONN):
    current = get_or_404(conn, deal, deal_id, "Deal")
    conn.execute(db.activity.delete().where(db.activity.c.deal_id == deal_id))
    conn.execute(deal.delete().where(deal.c.id == current["id"]))
