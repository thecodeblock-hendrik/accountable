from datetime import date

from tests.helpers import contact, deal_row, org
from tests.test_activities import log


def build(client, conn):
    """Won: 3 in the last 12 months (R1,000, R2,000, R3,000) and 1 in the 12 before (R4,000).
    Open: new R1,000 at 10%, proposal R2,000 at 50% (7 days late), negotiation R3,000 at 75% (closes in 19 days)."""
    org_id = org(client)
    ann = contact(client, org_id, "Ann Smith")
    ids = {}

    def add(key, stage, value, prob, close):
        ids[key] = deal_row(conn, org_id, ann, name=key, stage=stage, value_cents=value * 100, probability=prob, close_date=close)

    add("won_dec", "won", 1000, 100, date(2026, 12, 5))
    add("won_nov", "won", 2000, 100, date(2026, 11, 10))
    add("won_jan", "won", 3000, 100, date(2026, 1, 20))
    add("won_old", "won", 4000, 100, date(2025, 12, 31))
    add("lost", "lost", 5000, 0, date(2026, 6, 1))
    add("new", "new", 1000, 10, date(2027, 6, 1))
    add("late", "proposal", 2000, 50, date(2026, 12, 10))
    add("soon", "negotiation", 3000, 75, date(2027, 1, 5))
    return org_id, ann, ids


def read(client):
    return client.get("/api/dashboard").json()


def test_tiles(client, conn):
    build(client, conn)
    tiles = read(client)["tiles"]
    assert tiles["open_value_cents"] == 6000_00 and tiles["open_count"] == 3
    assert tiles["expected_revenue_cents"] == 100_00 + 1000_00 + 2250_00
    assert (tiles["deals_won"], tiles["revenue_won_cents"]) == (3, 6000_00)
    assert (tiles["previous_deals_won"], tiles["previous_revenue_won_cents"]) == (1, 4000_00)
    assert tiles["overdue_follow_ups"] == 0


def test_d7_twenty_four_months_with_zeros(client, conn):
    build(client, conn)
    months = read(client)["months"]
    assert len(months) == 24
    assert months[0]["month"] == "2025-01" and months[-1]["month"] == "2026-12"
    by = {m["month"]: m for m in months}
    assert by["2026-12"] == {"month": "2026-12", "deals_won": 1, "revenue_won_cents": 1000_00}
    assert by["2026-11"]["deals_won"] == 1 and by["2026-01"]["revenue_won_cents"] == 3000_00
    assert by["2026-02"] == {"month": "2026-02", "deals_won": 0, "revenue_won_cents": 0}
    assert by["2025-12"]["revenue_won_cents"] == 4000_00


def test_funnel_counts_each_stage_and_later_without_lost(client, conn):
    build(client, conn)
    funnel = {f["stage"]: (f["count"], f["value_cents"]) for f in read(client)["funnel"]}
    assert funnel["won"] == (4, 10000_00)
    assert funnel["negotiation"] == (5, 13000_00)
    assert funnel["proposal"] == (6, 15000_00)
    assert funnel["qualified"] == (6, 15000_00)
    assert funnel["new"] == (7, 16000_00)


def test_follow_ups_in_three_groups_earliest_first(client, conn):
    org_id, ann, ids = build(client, conn)
    log(client, deal_id=ids["late"], follow_up_date="2026-12-10", description="chase")
    log(client, contact_id=ann, follow_up_date="2026-12-17", description="today call")
    log(client, deal_id=ids["soon"], follow_up_date="2026-12-31", description="last day")
    log(client, deal_id=ids["soon"], follow_up_date="2026-12-20", description="earlier")
    log(client, deal_id=ids["soon"], follow_up_date="2027-01-01", description="too far")
    finished = log(client, deal_id=ids["soon"], follow_up_date="2026-12-18", description="done one").json()
    client.post(f"/api/activities/{finished['id']}/done")

    groups = read(client)["follow_ups"]
    assert [f["description"] for f in groups["overdue"]] == ["chase"]
    assert [f["description"] for f in groups["today"]] == ["today call"]
    assert [f["description"] for f in groups["next_14_days"]] == ["earlier", "last day"]
    chase = groups["overdue"][0]
    assert (chase["subject_kind"], chase["subject_name"], chase["contact_name"]) == ("deal", "late", "Ann Smith")
    assert read(client)["tiles"]["overdue_follow_ups"] == 1


def test_recent_activity_is_the_latest_ten(client, conn):
    _, ann, _ = build(client, conn)
    for n in range(12):
        log(client, contact_id=ann, description=f"entry {n}")
    recent = read(client)["recent_activity"]
    assert len(recent) == 10 and recent[0]["description"] == "entry 11"


def test_needs_attention(client, conn):
    build(client, conn)
    attention = read(client)["needs_attention"]
    assert [(d["name"], d["days"]) for d in attention["late"]] == [("late", 7)]
    assert [(d["name"], d["days"]) for d in attention["closing_soon"]] == [("soon", 19)]
    assert attention["late"][0]["contact_name"] == "Ann Smith"


def test_a_deal_moved_to_won_and_a_new_follow_up_change_the_figures(client, conn):
    _, ann, ids = build(client, conn)
    client.post(f"/api/deals/{ids['soon']}/move", json={"stage": "won", "index": 0})
    log(client, contact_id=ann, follow_up_date="2026-12-01")
    after = read(client)
    assert after["tiles"]["open_count"] == 2 and after["tiles"]["deals_won"] == 4
    assert after["tiles"]["revenue_won_cents"] == 9000_00
    assert after["months"][-1]["deals_won"] == 2
    assert after["tiles"]["overdue_follow_ups"] == 1
    assert after["needs_attention"]["closing_soon"] == []
