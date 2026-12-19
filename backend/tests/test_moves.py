import pytest

from tests.helpers import contact, org

DEAL = {"value_cents": 100_00, "close_date": "2027-02-01"}


class Board:
    """Deals created through the API, with helpers to move them and read each column."""

    def __init__(self, client):
        self.client = client
        self.org_id = org(client)
        self.contact_id = contact(client, self.org_id)
        self.ids: dict[str, int] = {}

    def add(self, name, stage="new"):
        body = {"name": name, "organization_id": self.org_id, "contact_id": self.contact_id, "stage": stage, **DEAL}
        self.ids[name] = self.client.post("/api/deals", json=body).json()["id"]

    def move(self, name, stage, index):
        return self.client.post(f"/api/deals/{self.ids[name]}/move", json={"stage": stage, "index": index})

    def column(self, stage):
        deals = [d for d in self.client.get("/api/deals").json() if d["stage"] == stage]
        assert [d["position"] for d in sorted(deals, key=lambda d: d["position"])] == list(range(len(deals)))
        return [d["name"] for d in sorted(deals, key=lambda d: d["position"])]


def board(client, *names, stage="new"):
    b = Board(client)
    for n in names:
        b.add(n, stage)
    return b


def test_ordering_within_a_column(client):
    b = board(client, "A", "B", "C", "D")
    b.move("D", "new", 0)
    assert b.column("new") == ["D", "A", "B", "C"]
    b.move("D", "new", 3)
    assert b.column("new") == ["A", "B", "C", "D"]
    b.move("A", "new", 2)
    assert b.column("new") == ["B", "C", "A", "D"]
    b.move("A", "new", 0)
    assert b.column("new") == ["A", "B", "C", "D"]


def test_index_counts_after_the_card_is_taken_out(client):
    b = board(client, "A", "B", "C")
    b.move("A", "new", 1)
    assert b.column("new") == ["B", "A", "C"]


def test_an_index_past_the_end_goes_to_the_bottom(client):
    b = board(client, "A", "B")
    b.move("A", "new", 99)
    assert b.column("new") == ["B", "A"]


def test_between_columns_top_middle_bottom(client):
    b = board(client, "A", "B", "C")
    for n in ("X", "Y"):
        b.add(n, "qualified")
    b.move("A", "qualified", 0)
    assert b.column("qualified") == ["A", "X", "Y"] and b.column("new") == ["B", "C"]
    b.move("B", "qualified", 2)
    assert b.column("qualified") == ["A", "X", "B", "Y"] and b.column("new") == ["C"]
    b.move("C", "qualified", 4)
    assert b.column("qualified") == ["A", "X", "B", "Y", "C"] and b.column("new") == []


def test_r7_and_r10_stage_probability_and_a_timeline_entry(client):
    b = board(client, "A")
    moved = b.move("A", "negotiation", 0).json()
    assert moved["stage"] == "negotiation" and moved["probability"] == 75
    entries = client.get(f"/api/deals/{b.ids['A']}/timeline").json()
    assert [e["description"] for e in entries] == ["Moved from New to Negotiation"]
    assert entries[0]["is_automatic"] and entries[0]["kind"] == "stage_change"


def test_moving_within_a_column_adds_no_entry_and_keeps_the_probability(client):
    b = board(client, "A", "B")
    client.put(f"/api/deals/{b.ids['A']}", json={"name": "A", "organization_id": b.org_id, "contact_id": b.contact_id,
                                                  "stage": "new", "probability": 33, **DEAL})
    b.move("A", "new", 1)
    assert client.get(f"/api/deals/{b.ids['A']}").json()["probability"] == 33
    assert client.get(f"/api/deals/{b.ids['A']}/timeline").json() == []


def test_r9_a_move_to_won(client):
    b = board(client, "A")
    won = b.move("A", "won", 0).json()
    assert won["close_date"] == "2026-12-17" and won["probability"] == 100
    entry = client.get(f"/api/deals/{b.ids['A']}/timeline").json()[0]
    assert "expected close was 2027-02-01" in entry["description"]
    assert client.get(f"/api/contacts/{b.contact_id}").json()["status"] == "customer"
    own = client.get(f"/api/contacts/{b.contact_id}/timeline").json()
    assert [e["description"] for e in own] == ["Became a customer"]


def test_r9_the_contact_becomes_a_customer_once(client):
    b = board(client, "A", "B")
    b.move("A", "won", 0)
    b.move("B", "won", 0)
    assert len(client.get(f"/api/contacts/{b.contact_id}/timeline").json()) == 1


def test_r9_moving_out_of_won_changes_neither_contact_nor_date(client):
    b = board(client, "A")
    b.move("A", "won", 0)
    back = b.move("A", "proposal", 0).json()
    assert back["close_date"] == "2026-12-17" and back["probability"] == 50
    assert client.get(f"/api/contacts/{b.contact_id}").json()["status"] == "customer"


def test_lost_has_zero_probability_and_an_entry(client):
    b = board(client, "A", stage="proposal")
    lost = b.move("A", "lost", 0).json()
    assert lost["probability"] == 0
    assert client.get(f"/api/deals/{b.ids['A']}/timeline").json()[0]["description"] == "Moved from Proposal to Lost"


def test_a_stage_change_through_edit_follows_the_same_rules(client):
    b = board(client, "A")
    body = {"name": "A", "organization_id": b.org_id, "contact_id": b.contact_id, "stage": "won", **DEAL}
    edited = client.put(f"/api/deals/{b.ids['A']}", json=body).json()
    assert edited["close_date"] == "2026-12-17"
    assert client.get(f"/api/contacts/{b.contact_id}").json()["status"] == "customer"
    assert b.column("won") == ["A"]


def test_the_organization_timeline_shows_the_stage_change(client):
    b = board(client, "A")
    b.move("A", "qualified", 0)
    texts = [e["description"] for e in client.get(f"/api/organizations/{b.org_id}/timeline").json()]
    assert texts == ["Moved from New to Qualified"]


def test_unknown_deal_and_bad_index(client):
    b = board(client, "A")
    assert client.post("/api/deals/999/move", json={"stage": "new", "index": 0}).status_code == 404
    assert b.move("A", "new", -1).status_code == 422


@pytest.mark.parametrize("entered, saved", [("2027-03-01", "2026-12-17"), ("2026-11-05", "2026-11-05")])
def test_a_deal_created_as_won_follows_the_won_rules(client, entered, saved):
    acme = org(client)
    ann = contact(client, acme)
    body = {"name": "Direct", "organization_id": acme, "contact_id": ann, "stage": "won", "value_cents": 100, "close_date": entered}

    created = client.post("/api/deals", json=body).json()

    assert created["close_date"] == saved
    assert client.get(f"/api/contacts/{ann}").json()["status"] == "customer"
    assert [a["description"] for a in client.get(f"/api/deals/{created['id']}/timeline").json()] == ["Added as Won"]
    assert client.get("/api/dashboard").json()["tiles"]["deals_won"] == 1


def test_winning_and_changing_the_close_date_in_one_edit_records_the_old_expected_date(client):
    acme = org(client)
    ann = contact(client, acme)
    body = {"name": "Edited", "organization_id": acme, "contact_id": ann, "value_cents": 100, "close_date": "2027-01-15"}
    deal_id = client.post("/api/deals", json=body).json()["id"]

    client.put(f"/api/deals/{deal_id}", json={**body, "stage": "won", "close_date": "2027-02-20"})

    note = client.get(f"/api/deals/{deal_id}/timeline").json()[0]["description"]
    assert note == "Moved from New to Won (expected close was 2027-01-15)"
