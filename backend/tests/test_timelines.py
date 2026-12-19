from tests.helpers import contact, deal_row, org
from tests.test_activities import log


def ids(client, path):
    return [a["id"] for a in client.get(path).json()]


def test_timelines_are_newest_first_and_hold_the_right_entries(client, conn):
    org_id = org(client)
    ann = contact(client, org_id, "Ann")
    bob = contact(client, org_id, "Bob")
    deal_id = deal_row(conn, org_id, ann)

    old_on_contact = log(client, contact_id=ann, occurred_on="2026-11-01").json()["id"]
    new_on_contact = log(client, contact_id=ann, occurred_on="2026-12-10").json()["id"]
    on_deal = log(client, deal_id=deal_id, occurred_on="2026-12-05").json()["id"]
    on_bob = log(client, contact_id=bob, occurred_on="2026-12-01").json()["id"]

    assert ids(client, f"/api/contacts/{ann}/timeline") == [new_on_contact, old_on_contact]
    assert ids(client, f"/api/deals/{deal_id}/timeline") == [on_deal]
    assert ids(client, f"/api/organizations/{org_id}/timeline") == [new_on_contact, on_deal, on_bob, old_on_contact]


def test_p2_a_contact_timeline_has_only_their_own_activities(client, conn):
    org_id = org(client)
    ann = contact(client, org_id)
    deal_id = deal_row(conn, org_id, ann)
    log(client, deal_id=deal_id)
    assert ids(client, f"/api/contacts/{ann}/timeline") == []


def test_unknown_records_are_404(client):
    for path in ("organizations", "contacts", "deals"):
        assert client.get(f"/api/{path}/999/timeline").status_code == 404
