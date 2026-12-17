from tests.helpers import contact, deal_row, org


def log(client, **extra):
    return client.post("/api/activities", json={"kind": "note", "description": "Spoke to them", **extra})


def setup(client, conn):
    org_id = org(client)
    contact_id = contact(client, org_id)
    return org_id, contact_id, deal_row(conn, org_id, contact_id)


def test_log_on_a_contact_or_a_deal_but_not_both_or_neither(client, conn):
    org_id, contact_id, deal_id = setup(client, conn)
    assert log(client, contact_id=contact_id).status_code == 201
    assert log(client, deal_id=deal_id).status_code == 201
    assert log(client).status_code == 422
    assert log(client, contact_id=contact_id, deal_id=deal_id).status_code == 422
    assert log(client, contact_id=contact_id, description="").status_code == 422


def test_r11_the_organization_is_stamped_and_stays_after_a_move(client):
    first, second = org(client, "First"), org(client, "Second")
    contact_id = contact(client, first)
    before = log(client, contact_id=contact_id).json()
    assert before["organization_name"] == "First"

    body = client.get(f"/api/contacts/{contact_id}").json()
    client.put(f"/api/contacts/{contact_id}", json={**body, "organization_id": second})
    after = log(client, contact_id=contact_id).json()

    assert after["organization_name"] == "Second"
    assert client.get(f"/api/organizations/{first}/timeline").json()[0]["id"] == before["id"]
    assert [a["id"] for a in client.get(f"/api/organizations/{second}/timeline").json()] == [after["id"]]
    own = [a["id"] for a in client.get(f"/api/contacts/{contact_id}/timeline").json()]
    assert own == [after["id"], before["id"]]


def test_r12_edit_delete_user_entries_and_refuse_automatic_ones(client, conn):
    from datetime import datetime

    from sqlalchemy import insert

    from app import db

    org_id, contact_id, _ = setup(client, conn)
    made = log(client, contact_id=contact_id).json()
    edited = client.put(f"/api/activities/{made['id']}", json={
        "kind": "call", "description": "Changed", "occurred_on": "2026-12-01", "follow_up_date": "2026-12-20"})
    assert edited.json()["description"] == "Changed" and edited.json()["kind"] == "call"
    assert client.delete(f"/api/activities/{made['id']}").status_code == 204

    auto = conn.execute(insert(db.activity).values(kind="status_change", contact_id=contact_id, organization_id=org_id,
                                                   description="Became a customer", occurred_at=datetime(2026, 12, 1))).inserted_primary_key[0]
    conn.commit()
    change = {"kind": "note", "description": "x", "occurred_on": "2026-12-01"}
    assert client.put(f"/api/activities/{auto}", json=change).status_code == 409
    assert client.delete(f"/api/activities/{auto}").status_code == 409


def test_mark_a_follow_up_done(client, conn):
    _, contact_id, _ = setup(client, conn)
    with_follow_up = log(client, contact_id=contact_id, follow_up_date="2026-12-20").json()
    assert with_follow_up["done"] is False
    done = client.post(f"/api/activities/{with_follow_up['id']}/done").json()
    assert done["done"] is True
    plain = log(client, contact_id=contact_id).json()
    assert client.post(f"/api/activities/{plain['id']}/done").status_code == 409


def test_editing_without_changing_the_date_keeps_the_order(client, conn):
    _, contact_id, _ = setup(client, conn)
    first = log(client, contact_id=contact_id, description="first").json()
    log(client, contact_id=contact_id, description="second")
    edit = {"kind": "note", "description": "first, edited", "occurred_on": first["occurred_at"][:10]}
    client.put(f"/api/activities/{first['id']}", json=edit)
    texts = [a["description"] for a in client.get(f"/api/contacts/{contact_id}/timeline").json()]
    assert texts == ["second", "first, edited"]
