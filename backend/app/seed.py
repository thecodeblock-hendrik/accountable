"""Sample data. Run with `npm run seed` to reset the database to it.

Dates are relative to today (from clock.py), so the charts look right on any day.
"""

import random
from datetime import date, datetime, time, timedelta

from sqlalchemy import insert
from sqlalchemy.engine import Connection

from app import db
from app.clock import today
from app.rules import STAGE_PROBABILITY

ORGS = [
    ("Karoo Fresh Produce", "karoofresh.co.za", "Agriculture"),
    ("Table Bay Logistics", "tablebaylogistics.co.za", "Logistics"),
    ("Jozi Fintech Labs", "jozifintech.co.za", "Financial services"),
    ("Drakensberg Outfitters", "drakensbergoutfitters.co.za", "Retail"),
    ("Cape Winelands Estates", "winelandsestates.co.za", "Hospitality"),
    ("Sunbird Solar", "sunbirdsolar.co.za", "Energy"),
    ("Highveld Steel Works", "highveldsteel.co.za", "Manufacturing"),
    ("Ubuntu Health Partners", "ubuntuhealth.co.za", "Healthcare"),
    ("Kalahari Mining Supplies", "kalaharimining.co.za", "Mining"),
    ("Baobab Education Trust", "baobabtrust.org.za", "Education"),
    ("Protea Property Group", "proteaproperty.co.za", "Real estate"),
    ("Savanna Telecoms", "savannatel.co.za", "Telecoms"),
    ("Garden Route Foods", "gardenroutefoods.co.za", "Food and beverage"),
    ("Lionshead Insurance", "lionsheadinsure.co.za", "Financial services"),
    ("Mzansi Media House", "mzansimedia.co.za", "Media"),
]
FIRST = [
    "Thandi", "Pieter", "Naledi", "Johan", "Lerato", "Sipho", "Annelie", "Kagiso", "Zanele", "Dewald",
    "Palesa", "Riaan", "Nomsa", "Bongani", "Elmarie", "Thabo", "Yusuf", "Karabo", "Marlize", "Themba",
]
LAST = [
    "Nkosi", "van der Merwe", "Dlamini", "Botha", "Mokoena", "Naidoo", "Pretorius", "Khumalo", "Venter", "Mahlangu",
    "Jacobs", "Sithole", "Els", "Molefe", "Govender", "Radebe", "Steyn", "Zulu", "Coetzee", "Mthembu",
]
JOB_TITLES = ["Managing Director", "Operations Manager", "Finance Manager", "Head of Sales", "IT Manager", "Procurement Lead"]
FOLLOW_UPS = [
    "Send revised quote", "Call about renewal", "Email contract draft", "Book demo with finance",
    "Check in after proposal", "Confirm site visit", "Send case study",
]
PRODUCTS = [
    "Fleet tracking rollout", "Annual licence renewal", "Warehouse system", "Staff training programme",
    "Payments integration", "Site survey and install", "Reporting platform", "Support retainer",
    "Website rebuild", "Equipment supply", "Compliance audit", "Customer portal",
]
NO_DEAL_CONTACTS = {5, 12, 19, 26, 33, 37}
WON_DAYS_AGO = [4, 35, 60, 95, 130, 170, 210, 250, 300, 340, 395, 450, 520, 600]
LOST_DAYS_AGO = [20, 55, 100, 150, 200, 260, 330]
OPEN_STAGES_PLAN = ["new"] * 6 + ["qualified"] * 6 + ["proposal"] * 6 + ["negotiation"] * 6
LATE_DAYS = [-3, -9, -16, -24, -40]
UPCOMING_DAYS = [3, 8, 12, 19, 24, 28, 33, 41, 50, 58, 66, 75, 84, 95, 105, 118, 125, 110, 70]
OVERDUE_FOLLOW_UPS = [-2, -5, -9, -14]
DUE_FOLLOW_UPS = [0, 1, 2, 4, 6, 9, 11, 13]
TOTAL_ACTIVITIES = 100


def at(day: date, hour: int = 10) -> datetime:
    return datetime.combine(day, time(hour))


def clear(conn: Connection) -> None:
    """Remove every row, children first."""
    for table in (db.activity, db.deal, db.contact, db.organization):
        conn.execute(table.delete())


def seed_organizations(conn: Connection) -> list[int]:
    rows = [
        dict(name=n, website=f"https://www.{d}", industry=i, notes=f"{n} has been a client since the start of the pilot.")
        for n, d, i in ORGS
    ]
    return [conn.execute(insert(db.organization).values(**r)).inserted_primary_key[0] for r in rows]


def seed_contacts(conn: Connection, org_ids: list[int]) -> list[dict]:
    """40 contacts: three at each of the first ten organizations, two at the rest."""
    contacts = []
    for n in range(40):
        org = n // 3 if n < 30 else 10 + (n - 30) // 2
        first, last = FIRST[n % 20], LAST[(n * 7 + n // 20) % 20]
        domain = ORGS[org][1]
        contacts.append(dict(
            name=f"{first} {last}",
            email=f"{first}.{last}@{domain}".lower().replace(" ", ""),
            phone=f"+27 82 555 {1000 + n * 13:04d}",
            job_title=JOB_TITLES[n % len(JOB_TITLES)],
            organization_id=org_ids[org],
            status="lead",
        ))
    return contacts


def deal_plan(rng: random.Random) -> list[dict]:
    """Stage, close date and value for each of the 45 deals."""
    t = today()
    plan = [dict(stage="won", close=t - timedelta(days=d)) for d in WON_DAYS_AGO]
    plan += [dict(stage="lost", close=t - timedelta(days=d)) for d in LOST_DAYS_AGO]
    days = LATE_DAYS + UPCOMING_DAYS
    stages = OPEN_STAGES_PLAN[:]
    rng.shuffle(stages)
    plan += [dict(stage=s, close=t + timedelta(days=d)) for s, d in zip(stages, days)]
    for deal in plan:
        deal["value_cents"] = rng.randrange(60, 3600) * 25000
    plan[3]["value_cents"] = 48_250_50
    plan[30]["value_cents"] = 15_000_00
    return plan


def pick_contact(contacts: list[dict], org_index: int, turn: int) -> int:
    """Index of a contact at the organization that is allowed to have deals."""
    members = [i for i, c in enumerate(contacts) if c["org_index"] == org_index and i not in NO_DEAL_CONTACTS]
    return members[turn % len(members)]


def seed_deals(conn: Connection, org_ids, contacts, contact_ids, rng) -> list[dict]:
    plan = deal_plan(rng)
    deals, per_stage = [], {}
    for n, p in enumerate(plan):
        org_index = (n * 4 + n // 15) % 15
        c = pick_contact(contacts, org_index, n // 15 + n)
        stage = p["stage"]
        position = per_stage.get(stage, 0)
        per_stage[stage] = position + 1
        probability = STAGE_PROBABILITY[stage]
        if n in (33, 40):
            probability = min(95, probability + 15)
        deal = dict(
            name=PRODUCTS[n % len(PRODUCTS)],
            organization_id=org_ids[org_index], contact_id=contact_ids[c], stage=stage,
            value_cents=p["value_cents"], probability=probability, close_date=p["close"], position=position,
        )
        deal["id"] = conn.execute(insert(db.deal).values(**deal)).inserted_primary_key[0]
        deal["contact_index"] = c
        deals.append(deal)
    return deals


def set_statuses(conn: Connection, contacts, contact_ids, deals) -> set[int]:
    """Customers have won a deal. Others are leads or qualified. Returns the customer indexes."""
    customers = {d["contact_index"] for d in deals if d["stage"] == "won"}
    for i, c in enumerate(contacts):
        if i in customers:
            status = "customer"
        elif any(d["contact_index"] == i and d["stage"] != "new" for d in deals) or i % 2:
            status = "qualified"
        else:
            status = "lead"
        conn.execute(db.contact.update().where(db.contact.c.id == contact_ids[i]).values(status=status))
    return customers


def stage_moves(deal: dict) -> list[tuple[str, str]]:
    """The latest move of a deal, as (from, to). A new deal has none."""
    previous = {"qualified": "new", "proposal": "qualified", "negotiation": "proposal",
                "won": "negotiation", "lost": "proposal"}
    stage = deal["stage"]
    return [(previous[stage], stage)] if stage in previous else []


def automatic_rows(deals, contact_ids, customers, org_ids_by_contact) -> list[dict]:
    """Stage-change entries for every deal, and a customer entry for each customer."""
    t = today()
    rows = []
    for d in deals:
        moves = stage_moves(d)
        end = min(d["close_date"], t)
        for k, (a, b) in enumerate(moves):
            day = end if d["stage"] == "won" else end - timedelta(days=3 + k)
            rows.append(dict(kind="stage_change", deal_id=d["id"], organization_id=d["organization_id"],
                             description=f"Moved from {a.title()} to {b.title()}", occurred_at=at(day, 9)))
    for d in deals:
        if d["stage"] == "won":
            rows.append(dict(kind="status_change", contact_id=contact_ids[d["contact_index"]],
                             organization_id=d["organization_id"], description="Became a customer",
                             occurred_at=at(d["close_date"], 10)))
    return rows


NOTE_TEXT = {
    "note": ["Reviewed the requirements document", "Internal note on budget approval", "Decision maker is on leave until month end",
             "Sent the revised scope to the team", "Prefers email over calls"],
    "call": ["Intro call about their needs", "Discussed pricing and timelines", "Checked in on the proposal",
             "Walked through the demo", "Call about contract terms"],
    "email": ["Sent the proposal", "Sent the quote", "Replied to questions on delivery", "Shared case studies",
              "Sent the contract for signing"],
}


def user_rows(conn_deals, contact_ids, rng, count: int) -> list[dict]:
    """Notes, calls and emails on deals and contacts, with follow-ups of every kind."""
    t = today()
    open_deals = [d for d in conn_deals if d["stage"] in ("new", "qualified", "proposal", "negotiation")]
    follow_ups = [(o, False) for o in OVERDUE_FOLLOW_UPS] + [(o, False) for o in DUE_FOLLOW_UPS]
    done_ups = [(-30, True), (-21, True), (-12, True), (-7, True), (-3, True)]
    rows = []
    for n in range(count):
        d = open_deals[n % len(open_deals)] if n % 3 else conn_deals[n % len(conn_deals)]
        kind = ["note", "call", "email"][n % 3]
        row = dict(kind=kind, description=NOTE_TEXT[kind][(n // 3) % 5], organization_id=d["organization_id"],
                   occurred_at=at(t - timedelta(days=1 + (n * 5) % 120), 8 + n % 9), done=False)
        if n % 4 == 0 and n // 4 < len(open_deals):
            row["contact_id"] = contact_ids[d["contact_index"]]
        else:
            row["deal_id"] = d["id"]
        rows.append(row)
    for k, (offset, done) in enumerate(follow_ups + done_ups):
        deal = open_deals[(k * 5) % len(open_deals)]
        rows[k * 2].update(deal_id=deal["id"], organization_id=deal["organization_id"], follow_up_date=t + timedelta(days=offset), done=done)
        rows[k * 2].pop("contact_id", None)
        rows[k * 2]["description"] = FOLLOW_UPS[k % len(FOLLOW_UPS)]
    return rows


def left_behind_rows(contacts, contact_ids, org_ids, deals) -> list[dict]:
    """Activities logged while a contact was at another organization."""
    t = today()
    rows = []
    for k, c in enumerate(sorted(NO_DEAL_CONTACTS)[:3]):
        old_org = org_ids[(contacts[c]["org_index"] + 5 + k) % 15]
        rows.append(dict(kind="call", contact_id=contact_ids[c], organization_id=old_org, done=False,
                         description="Call while they were at their previous company",
                         occurred_at=at(t - timedelta(days=200 + k * 20), 11)))
    return rows


def seed_activities(conn, org_ids, contacts, contact_ids, deals, customers, rng) -> None:
    auto = automatic_rows(deals, contact_ids, customers, None)
    left = left_behind_rows(contacts, contact_ids, org_ids, deals)
    users = user_rows(deals, contact_ids, rng, TOTAL_ACTIVITIES - len(auto) - len(left))
    for row in auto + left + users:
        conn.execute(insert(db.activity).values(**{"done": False, **row}))


def reset(conn: Connection) -> None:
    """Replace all data with the sample data."""
    rng = random.Random(42)
    clear(conn)
    org_ids = seed_organizations(conn)
    contacts = seed_contacts(conn, org_ids)
    for c in contacts:
        c["org_index"] = org_ids.index(c["organization_id"])
    contact_ids = [
        conn.execute(insert(db.contact).values(**{k: v for k, v in c.items() if k != "org_index"})).inserted_primary_key[0]
        for c in contacts
    ]
    deals = seed_deals(conn, org_ids, contacts, contact_ids, rng)
    customers = set_statuses(conn, contacts, contact_ids, deals)
    seed_activities(conn, org_ids, contacts, contact_ids, deals, customers, rng)


def run() -> None:
    db.init_db()
    with db.get_engine().begin() as conn:
        reset(conn)


if __name__ == "__main__":
    run()
