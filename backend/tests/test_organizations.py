from sqlalchemy import insert

from app import db
from tests.helpers import contact, org


def create(client, name="Acme Ltd", **extra):
    return client.post("/api/organizations", json={"name": name, **extra})


def test_create_list_update_delete(client):
    created = create(client, website="https://acme.test", industry="Retail")
    assert created.status_code == 201
    org_id = created.json()["id"]
    assert created.json()["contact_count"] == 0

    assert [o["name"] for o in client.get("/api/organizations").json()] == ["Acme Ltd"]
    assert client.get(f"/api/organizations/{org_id}").json()["industry"] == "Retail"

    updated = client.put(f"/api/organizations/{org_id}", json={"name": "Acme Holdings"})
    assert updated.json()["name"] == "Acme Holdings"

    assert client.delete(f"/api/organizations/{org_id}").status_code == 204
    assert client.get(f"/api/organizations/{org_id}").status_code == 404


def test_name_is_required(client):
    assert client.post("/api/organizations", json={"name": ""}).status_code == 422


def add_contact(conn, org_id, name="Ann"):
    return conn.execute(insert(db.contact).values(name=name, organization_id=org_id)).inserted_primary_key[0]


def add_deal(conn, org_id, contact_id):
    from datetime import date

    conn.execute(insert(db.deal).values(
        name="Deal", organization_id=org_id, contact_id=contact_id,
        value_cents=100, probability=10, close_date=date(2027, 1, 1)))


def test_r1_delete_is_blocked_with_contacts_and_deals(client, conn):
    org_id = create(client).json()["id"]
    for name in ("Ann", "Bob", "Cy"):
        contact_id = add_contact(conn, org_id, name)
    add_deal(conn, org_id, contact_id)
    add_deal(conn, org_id, contact_id)
    conn.commit()

    blocked = client.delete(f"/api/organizations/{org_id}")
    assert blocked.status_code == 409
    assert blocked.json()["detail"] == "Acme Ltd still has 3 contacts and 2 deals. Remove them first."

    impact = client.get(f"/api/deletion-impact/organization/{org_id}").json()
    assert impact["can_delete"] is False
    assert "3 contacts and 2 deals" in impact["message"]


def test_r1_message_names_only_what_is_there(client, conn):
    org_id = create(client).json()["id"]
    add_contact(conn, org_id)
    conn.commit()
    assert client.delete(f"/api/organizations/{org_id}").json()["detail"] == (
        "Acme Ltd still has 1 contact. Remove them first."
    )


def test_counts_in_the_list(client, conn):
    org_id = create(client).json()["id"]
    add_contact(conn, org_id)
    conn.commit()
    assert client.get("/api/organizations").json()[0]["contact_count"] == 1


def test_delete_is_blocked_while_activities_from_moved_contacts_remain(client):
    old, new = org(client, "Old Co"), org(client, "New Co")
    person = contact(client, old, "Mover")
    client.post("/api/activities", json={"kind": "note", "contact_id": person, "description": "hello"})
    client.put(f"/api/contacts/{person}", json={"name": "Mover", "organization_id": new})

    impact = client.get(f"/api/deletion-impact/organization/{old}").json()
    assert impact["can_delete"] is False
    assert "1 activity" in impact["message"]
    assert client.delete(f"/api/organizations/{old}").status_code == 409
