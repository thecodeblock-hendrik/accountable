from datetime import date, datetime

import pytest
from sqlalchemy import insert, select, text
from sqlalchemy.exc import IntegrityError

from app.db import activity, contact, deal, organization

WHEN = datetime(2026, 12, 1, 10)


def make_org(conn):
    return conn.execute(insert(organization).values(name="Acme")).inserted_primary_key[0]


def make_contact(conn, org_id):
    return conn.execute(insert(contact).values(name="Ann", organization_id=org_id)).inserted_primary_key[0]


def make_deal(conn, org_id, contact_id, value_cents=1250):
    return conn.execute(
        insert(deal).values(
            name="D", organization_id=org_id, contact_id=contact_id,
            value_cents=value_cents, probability=10, close_date=date(2027, 1, 1),
        )
    ).inserted_primary_key[0]


def test_foreign_keys_are_on(conn):
    assert conn.execute(text("PRAGMA foreign_keys")).scalar() == 1


def test_foreign_keys_do_not_cascade(conn):
    org_id = make_org(conn)
    make_contact(conn, org_id)
    with pytest.raises(IntegrityError):
        conn.execute(organization.delete().where(organization.c.id == org_id))


def test_activity_needs_exactly_one_of_contact_and_deal(conn):
    org_id = make_org(conn)
    contact_id = make_contact(conn, org_id)
    deal_id = make_deal(conn, org_id, contact_id)
    base = dict(kind="note", organization_id=org_id, description="x", occurred_at=WHEN)
    for ids in ({}, {"contact_id": contact_id, "deal_id": deal_id}):
        with pytest.raises(IntegrityError), conn.begin_nested():
            conn.execute(insert(activity).values(**base, **ids))
    conn.execute(insert(activity).values(**base, contact_id=contact_id))
    conn.execute(insert(activity).values(**base, deal_id=deal_id))


def test_money_round_trips_as_cents(conn):
    org_id = make_org(conn)
    deal_id = make_deal(conn, org_id, make_contact(conn, org_id), value_cents=4800000)
    got = conn.execute(select(deal.c.value_cents).where(deal.c.id == deal_id)).scalar_one()
    assert got == 4800000
