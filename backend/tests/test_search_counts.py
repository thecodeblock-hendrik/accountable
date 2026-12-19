from tests.helpers import contact, deal_row, org
from tests.test_activities import log


def search(client, q):
    return client.get("/api/search", params={"q": q}).json()


def test_search_finds_each_kind_by_name_ignoring_case(client, conn):
    org_id = org(client, "Sunbird Solar")
    ann = contact(client, org_id, "Sunny Day")
    deal_row(conn, org_id, ann, name="Sunroof install")
    org(client, "Other Co")

    found = search(client, "SUN")
    assert [o["name"] for o in found["organizations"]] == ["Sunbird Solar"]
    assert [c["name"] for c in found["contacts"]] == ["Sunny Day"]
    assert found["contacts"][0]["detail"] == "Sunbird Solar"
    assert [d["name"] for d in found["deals"]] == ["Sunroof install"]


def test_search_caps_each_kind_at_five_and_ignores_blank_and_wildcards(client):
    for n in range(8):
        org(client, f"Acme {n}")
    assert len(search(client, "acme")["organizations"]) == 5
    assert search(client, "  ") == {"organizations": [], "contacts": [], "deals": []}
    assert search(client, "%")["organizations"] == []


def test_counts_match_the_data(client, conn):
    org_id = org(client)
    ann = contact(client, org_id)
    contact(client, org_id, "Bob")
    deal_row(conn, org_id, ann, stage="new")
    deal_row(conn, org_id, ann, stage="won")
    log(client, contact_id=ann, follow_up_date="2026-12-01")
    log(client, contact_id=ann, follow_up_date="2026-12-17")
    done = log(client, contact_id=ann, follow_up_date="2026-12-02").json()
    client.post(f"/api/activities/{done['id']}/done")

    assert client.get("/api/counts").json() == {
        "organizations": 1, "contacts": 2, "deals": 2, "open_deals": 1, "overdue_follow_ups": 1,
    }
