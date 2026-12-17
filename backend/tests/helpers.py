"""Small builders for tests that use the API."""
from datetime import date

from sqlalchemy import insert

from app import db


def org(client, name="Acme Ltd"):
    return client.post("/api/organizations", json={"name": name}).json()["id"]


def contact(client, org_id, name="Ann Smith", **extra):
    body = {"name": name, "organization_id": org_id, **extra}
    return client.post("/api/contacts", json=body).json()["id"]


def deal_row(conn, org_id, contact_id, name="Big deal", stage="new", **extra):
    """Insert a deal directly, bypassing the API."""
    values = dict(name=name, organization_id=org_id, contact_id=contact_id, stage=stage,
                  value_cents=100_00, probability=10, close_date=date(2027, 1, 1), position=0)
    deal_id = conn.execute(insert(db.deal).values(**{**values, **extra})).inserted_primary_key[0]
    conn.commit()
    return deal_id
