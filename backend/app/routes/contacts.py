from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, insert, select
from sqlalchemy.engine import Connection

from app import db
from app.impact import contact_deals, contact_impact
from app.lookup import get_or_404
from app.rules import plural
from app.schemas import ContactIn, ContactOut

router = APIRouter(prefix="/contacts", tags=["contacts"])

contact, org = db.contact, db.organization


def with_names():
    deals = select(func.count()).where(db.deal.c.contact_id == contact.c.id).scalar_subquery()
    return select(contact, org.c.name.label("organization_name"), deals.label("deal_count")).join(
        org, org.c.id == contact.c.organization_id
    )


def load(conn: Connection, contact_id: int) -> dict:
    row = conn.execute(with_names().where(contact.c.id == contact_id)).mappings().first()
    if row is None:
        raise HTTPException(404, "Contact not found.")
    return dict(row)


def check_organization(conn: Connection, org_id: int) -> None:
    """R5: a contact must belong to an organization that exists."""
    if conn.execute(select(org.c.id).where(org.c.id == org_id)).first() is None:
        raise HTTPException(422, "Choose an organization.")


def check_move(conn: Connection, current: dict, new_org_id: int) -> None:
    """R6: a contact with deals can't change organization."""
    if new_org_id == current["organization_id"]:
        return
    deals = contact_deals(conn, current["id"])
    if deals:
        raise HTTPException(
            409,
            f"{current['name']} has {plural(len(deals), 'deal')} ({', '.join(deals)}), "
            "so can't move to another organization. Move or remove the deals first.",
        )


@router.get("", response_model=list[ContactOut])
def list_contacts(status: str | None = None, conn: Connection = Depends(db.get_conn)):
    query = with_names().order_by(contact.c.name)
    if status:
        query = query.where(contact.c.status == status)
    return conn.execute(query).mappings().all()


@router.post("", response_model=ContactOut, status_code=201)
def create_contact(body: ContactIn, conn: Connection = Depends(db.get_conn)):
    check_organization(conn, body.organization_id)
    new_id = conn.execute(insert(contact).values(**body.model_dump())).inserted_primary_key[0]
    return load(conn, new_id)


@router.get("/{contact_id}", response_model=ContactOut)
def read_contact(contact_id: int, conn: Connection = Depends(db.get_conn)):
    return load(conn, contact_id)


@router.put("/{contact_id}", response_model=ContactOut)
def update_contact(contact_id: int, body: ContactIn, conn: Connection = Depends(db.get_conn)):
    current = get_or_404(conn, contact, contact_id, "Contact")
    check_organization(conn, body.organization_id)
    check_move(conn, current, body.organization_id)
    conn.execute(contact.update().where(contact.c.id == contact_id).values(**body.model_dump()))
    return load(conn, contact_id)


@router.delete("/{contact_id}", status_code=204)
def delete_contact(contact_id: int, conn: Connection = Depends(db.get_conn)):
    current = get_or_404(conn, contact, contact_id, "Contact")
    impact = contact_impact(conn, current)
    if not impact.can_delete:
        raise HTTPException(409, impact.message)
    conn.execute(db.activity.delete().where(db.activity.c.contact_id == contact_id))
    conn.execute(contact.delete().where(contact.c.id == contact_id))
