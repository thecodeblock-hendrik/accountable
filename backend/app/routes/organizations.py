from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, insert, select
from sqlalchemy.engine import Connection

from app import db
from app.impact import organization_impact
from app.lookup import get_or_404
from app.routes.contacts import with_names as contacts_query
from app.routes.deals import present as present_deal, with_names as deals_query
from app.schemas import ContactOut, DealOut, OrganizationIn, OrganizationOut

router = APIRouter(prefix="/organizations", tags=["organizations"])

org = db.organization


def with_counts():
    contacts = select(func.count()).where(db.contact.c.organization_id == org.c.id).scalar_subquery()
    deals = select(func.count()).where(db.deal.c.organization_id == org.c.id).scalar_subquery()
    return select(org, contacts.label("contact_count"), deals.label("deal_count"))


def load(conn: Connection, org_id: int) -> dict:
    row = conn.execute(with_counts().where(org.c.id == org_id)).mappings().first()
    if row is None:
        raise HTTPException(404, "Organization not found.")
    return dict(row)


@router.get("", response_model=list[OrganizationOut])
def list_organizations(conn: Connection = Depends(db.get_conn)):
    return conn.execute(with_counts().order_by(org.c.name)).mappings().all()


@router.post("", response_model=OrganizationOut, status_code=201)
def create_organization(body: OrganizationIn, conn: Connection = Depends(db.get_conn)):
    new_id = conn.execute(insert(org).values(**body.model_dump())).inserted_primary_key[0]
    return load(conn, new_id)


@router.get("/{org_id}", response_model=OrganizationOut)
def read_organization(org_id: int, conn: Connection = Depends(db.get_conn)):
    return load(conn, org_id)


@router.put("/{org_id}", response_model=OrganizationOut)
def update_organization(org_id: int, body: OrganizationIn, conn: Connection = Depends(db.get_conn)):
    get_or_404(conn, org, org_id, "Organization")
    conn.execute(org.update().where(org.c.id == org_id).values(**body.model_dump()))
    return load(conn, org_id)


@router.delete("/{org_id}", status_code=204)
def delete_organization(org_id: int, conn: Connection = Depends(db.get_conn)):
    row = get_or_404(conn, org, org_id, "Organization")
    impact = organization_impact(conn, row)
    if not impact.can_delete:
        raise HTTPException(409, impact.message)
    conn.execute(org.delete().where(org.c.id == org_id))


@router.get("/{org_id}/contacts", response_model=list[ContactOut])
def organization_contacts(org_id: int, conn: Connection = Depends(db.get_conn)):
    get_or_404(conn, org, org_id, "Organization")
    query = contacts_query().where(db.contact.c.organization_id == org_id).order_by(db.contact.c.name)
    return conn.execute(query).mappings().all()


@router.get("/{org_id}/deals", response_model=list[DealOut])
def organization_deals(org_id: int, conn: Connection = Depends(db.get_conn)):
    get_or_404(conn, org, org_id, "Organization")
    query = deals_query().where(db.deal.c.organization_id == org_id).order_by(db.deal.c.close_date, db.deal.c.id)
    return [present_deal(r) for r in conn.execute(query).mappings()]
