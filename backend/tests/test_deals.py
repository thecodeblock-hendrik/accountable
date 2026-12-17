from datetime import datetime

from sqlalchemy import func, insert, select

from app import db
from tests.helpers import contact, org


def body(org_id, contact_id, **extra):
    return {"name": "Fleet rollout", "organization_id": org_id, "contact_id": contact_id,
            "value_cents": 48_000_00, "close_date": "2027-02-01", **extra}


def make(client, **extra):
    org_id = org(client)
    contact_id = contact(client, org_id)
    created = client.post("/api/deals", json=body(org_id, contact_id, **extra))
    return org_id, contact_id, created


def test_create_read_list_with_names(client):
    _, _, created = make(client)
    assert created.status_code == 201
    got = client.get(f"/api/deals/{created.json()['id']}").json()
    assert got["organization_name"] == "Acme Ltd" and got["contact_name"] == "Ann Smith"
    assert [d["name"] for d in client.get("/api/deals").json()] == ["Fleet rollout"]


def test_r5_main_contact_must_belong_to_the_organization(client):
    first, second = org(client, "First"), org(client, "Second")
    outsider = contact(client, second, "Outsider")
    refused = client.post("/api/deals", json=body(first, outsider))
    assert refused.status_code == 422
    assert "Outsider" in refused.json()["detail"] and "First" in refused.json()["detail"]


def test_r5_value_and_probability_limits(client):
    org_id = org(client)
    contact_id = contact(client, org_id)
    assert client.post("/api/deals", json=body(org_id, contact_id, value_cents=-1)).status_code == 422
    assert client.post("/api/deals", json=body(org_id, contact_id, probability=101)).status_code == 422
    assert client.post("/api/deals", json={**body(org_id, contact_id), "close_date": None}).status_code == 422


def test_r7_a_new_deal_gets_its_stage_probability(client):
    for stage, probability in [("new", 10), ("qualified", 25), ("proposal", 50), ("negotiation", 75), ("won", 100), ("lost", 0)]:
        _, _, created = make(client, stage=stage)
        assert created.json()["probability"] == probability


def test_r7_a_hand_set_probability_is_kept_until_the_stage_changes(client):
    org_id, contact_id, created = make(client, probability=40)
    deal = created.json()
    assert deal["probability"] == 40
    same_stage = client.put(f"/api/deals/{deal['id']}", json=body(org_id, contact_id, probability=40, name="Renamed"))
    assert same_stage.json()["probability"] == 40
    moved = client.put(f"/api/deals/{deal['id']}", json=body(org_id, contact_id, probability=40, stage="proposal"))
    assert moved.json()["probability"] == 50


def test_r8_expected_revenue_rounds_to_the_cent(client):
    _, _, created = make(client, value_cents=333, probability=50)
    assert created.json()["expected_revenue_cents"] == 167
    _, _, created = make(client, value_cents=48_000_00, probability=25)
    assert created.json()["expected_revenue_cents"] == 12_000_00


def test_r8_late_only_for_open_deals_before_today(client):
    late = lambda **extra: make(client, **extra)[2].json()["is_late"]
    assert late(close_date="2026-12-16", stage="proposal") is True
    assert late(close_date="2026-12-17", stage="proposal") is False
    assert late(close_date="2026-12-16", stage="won") is False
    assert late(close_date="2026-12-16", stage="lost") is False


def test_r4_delete_removes_activities(client, conn):
    org_id, contact_id, created = make(client)
    deal_id = created.json()["id"]
    conn.execute(insert(db.activity).values(kind="note", deal_id=deal_id, organization_id=org_id,
                                            description="x", occurred_at=datetime(2026, 12, 1)))
    conn.commit()
    impact = client.get(f"/api/deletion-impact/deal/{deal_id}").json()
    assert impact["activity_count"] == 1 and "1 activity" in impact["message"]
    assert client.delete(f"/api/deals/{deal_id}").status_code == 204
    assert conn.execute(select(func.count()).select_from(db.activity)).scalar_one() == 0


def test_changing_the_organization_needs_a_contact_from_the_new_one(client):
    org_id, contact_id, created = make(client)
    other = org(client, "Other")
    deal_id = created.json()["id"]
    assert client.put(f"/api/deals/{deal_id}", json=body(other, contact_id)).status_code == 422
    new_contact = contact(client, other, "Zed")
    ok = client.put(f"/api/deals/{deal_id}", json=body(other, new_contact))
    assert ok.json()["organization_name"] == "Other" and ok.json()["contact_name"] == "Zed"


def test_deals_of_an_organization_and_of_a_contact(client):
    org_id, contact_id, _ = make(client)
    assert len(client.get(f"/api/organizations/{org_id}/deals").json()) == 1
    assert len(client.get(f"/api/deals?contact_id={contact_id}").json()) == 1
    assert client.get("/api/deals?contact_id=999").json() == []
