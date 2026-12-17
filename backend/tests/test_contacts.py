from datetime import datetime

from sqlalchemy import func, insert, select

from app import db
from tests.helpers import contact, deal_row, org


def test_create_read_update_and_list_with_organization_name(client):
    org_id = org(client)
    contact_id = contact(client, org_id, email="ann@acme.test")
    got = client.get(f"/api/contacts/{contact_id}").json()
    assert got["organization_name"] == "Acme Ltd" and got["status"] == "lead"
    updated = client.put(f"/api/contacts/{contact_id}", json={**got, "status": "qualified"})
    assert updated.json()["status"] == "qualified"
    assert [c["name"] for c in client.get("/api/contacts").json()] == ["Ann Smith"]


def test_status_filter(client):
    org_id = org(client)
    contact(client, org_id, "Lee", status="lead")
    contact(client, org_id, "Cam", status="customer")
    names = lambda q: [c["name"] for c in client.get(f"/api/contacts{q}").json()]
    assert names("") == ["Cam", "Lee"]
    assert names("?status=customer") == ["Cam"]
    assert names("?status=qualified") == []


def test_r5_an_organization_is_required(client):
    assert client.post("/api/contacts", json={"name": "Ann"}).status_code == 422
    assert client.post("/api/contacts", json={"name": "Ann", "organization_id": 999}).status_code == 422


def test_r2_delete_is_blocked_with_deals(client, conn):
    org_id = org(client)
    contact_id = contact(client, org_id)
    deal_row(conn, org_id, contact_id, name="Big deal")
    blocked = client.delete(f"/api/contacts/{contact_id}")
    assert blocked.status_code == 409
    assert "Big deal" in blocked.json()["detail"]
    assert client.get(f"/api/deletion-impact/contact/{contact_id}").json()["can_delete"] is False


def test_r3_delete_removes_activities_and_reports_the_count_first(client, conn):
    org_id = org(client)
    contact_id = contact(client, org_id)
    for _ in range(2):
        conn.execute(insert(db.activity).values(kind="note", contact_id=contact_id, organization_id=org_id,
                                                description="x", occurred_at=datetime(2026, 12, 1)))
    conn.commit()
    impact = client.get(f"/api/deletion-impact/contact/{contact_id}").json()
    assert impact["can_delete"] and impact["activity_count"] == 2
    assert "2 activities" in impact["message"]
    assert client.delete(f"/api/contacts/{contact_id}").status_code == 204
    assert conn.execute(select(func.count()).select_from(db.activity)).scalar_one() == 0


def test_r6_organization_change_is_blocked_with_deals_and_names_them(client, conn):
    first, second = org(client, "First"), org(client, "Second")
    contact_id = contact(client, first)
    deal_row(conn, first, contact_id, name="Big deal")
    body = client.get(f"/api/contacts/{contact_id}").json()
    blocked = client.put(f"/api/contacts/{contact_id}", json={**body, "organization_id": second})
    assert blocked.status_code == 409 and "Big deal" in blocked.json()["detail"]
    same = client.put(f"/api/contacts/{contact_id}", json={**body, "job_title": "CEO"})
    assert same.status_code == 200


def test_r6_a_contact_without_deals_can_move(client):
    first, second = org(client, "First"), org(client, "Second")
    contact_id = contact(client, first)
    body = client.get(f"/api/contacts/{contact_id}").json()
    moved = client.put(f"/api/contacts/{contact_id}", json={**body, "organization_id": second})
    assert moved.json()["organization_name"] == "Second"
    assert [c["name"] for c in client.get(f"/api/organizations/{second}/contacts").json()] == ["Ann Smith"]
