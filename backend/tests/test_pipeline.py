from tests.helpers import contact, org
from tests.test_activities import log


def add_deal(client, org_id, contact_id, name, stage, value_cents, **extra):
    body = {"name": name, "organization_id": org_id, "contact_id": contact_id, "stage": stage,
            "value_cents": value_cents, "close_date": "2027-02-01", **extra}
    return client.post("/api/deals", json=body).json()["id"]


def build(client):
    org_id = org(client)
    contact_id = contact(client, org_id)
    ids = {
        "a": add_deal(client, org_id, contact_id, "A", "new", 100_00),
        "b": add_deal(client, org_id, contact_id, "B", "new", 300_00, probability=50),
        "c": add_deal(client, org_id, contact_id, "C", "proposal", 200_00, close_date="2026-12-01"),
        "w": add_deal(client, org_id, contact_id, "W", "won", 1000_00),
        "l": add_deal(client, org_id, contact_id, "L", "lost", 400_00),
    }
    return contact_id, ids


def test_columns_follow_the_stage_order_with_cards_in_position_order(client):
    build(client)
    board = client.get("/api/pipeline").json()
    assert board["today"] == "2026-12-17"
    assert [c["stage"] for c in board["columns"]] == ["new", "qualified", "proposal", "negotiation", "won", "lost"]
    assert [c["name"] for c in board["columns"][0]["cards"]] == ["A", "B"]


def test_column_and_board_totals(client):
    build(client)
    board = client.get("/api/pipeline").json()
    new = board["columns"][0]
    assert (new["count"], new["value_cents"], new["expected_revenue_cents"]) == (2, 400_00, 10_00 + 150_00)
    won = board["columns"][4]
    assert (won["count"], won["value_cents"]) == (1, 1000_00)
    totals = board["totals"]
    assert totals["open_count"] == 3
    assert totals["open_value_cents"] == 600_00
    assert totals["expected_revenue_cents"] == 10_00 + 150_00 + 100_00
    assert totals["open_value_by_stage"] == {"new": 400_00, "qualified": 0, "proposal": 200_00, "negotiation": 0}


def test_totals_change_when_a_card_moves(client):
    _, ids = build(client)
    client.post(f"/api/deals/{ids['a']}/move", json={"stage": "won", "index": 0})
    totals = client.get("/api/pipeline").json()["totals"]
    assert totals["open_count"] == 2 and totals["open_value_cents"] == 500_00


def test_l7_totals_count_every_deal_in_a_big_column(client):
    org_id = org(client)
    contact_id = contact(client, org_id)
    for n in range(60):
        add_deal(client, org_id, contact_id, f"D{n}", "new", 100_00)
    new = client.get("/api/pipeline").json()["columns"][0]
    assert new["count"] == 60 and new["value_cents"] == 6000_00 and len(new["cards"]) == 60


def test_cards_carry_the_late_flag_and_the_earliest_undone_follow_up(client):
    contact_id, ids = build(client)
    log(client, deal_id=ids["a"], follow_up_date="2026-12-30")
    soon = log(client, deal_id=ids["a"], follow_up_date="2026-12-20").json()
    log(client, deal_id=ids["a"], follow_up_date="2026-12-10", description="done one")
    client.post(f"/api/activities/{soon['id'] + 1}/done")
    cards = {c["name"]: c for col in client.get("/api/pipeline").json()["columns"] for c in col["cards"]}
    assert cards["A"]["follow_up_date"] == "2026-12-20"
    assert cards["B"]["follow_up_date"] is None
    assert cards["C"]["is_late"] is True and cards["A"]["is_late"] is False
    assert cards["A"]["contact_name"] == "Ann Smith"
