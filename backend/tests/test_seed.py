from datetime import timedelta

from sqlalchemy import func, select

from app import db, seed
from app.clock import today


def count(conn, table, *where):
    return conn.execute(select(func.count()).select_from(table).where(*where)).scalar_one()


def test_seed_fills_every_table_with_the_spec_numbers(conn):
    seed.reset(conn)
    assert count(conn, db.organization) == 15
    assert count(conn, db.contact) == 40
    assert count(conn, db.deal) == 45
    assert count(conn, db.activity) == 100
    industries = conn.execute(select(func.count(func.distinct(db.organization.c.industry)))).scalar_one()
    assert industries >= 6


def test_seed_covers_every_stage_and_status(conn):
    seed.reset(conn)
    stages = set(conn.execute(select(db.deal.c.stage)).scalars())
    statuses = set(conn.execute(select(db.contact.c.status)).scalars())
    assert stages == {"new", "qualified", "proposal", "negotiation", "won", "lost"}
    assert statuses == {"lead", "qualified", "customer"}


def test_seed_deal_values_and_late_deals(conn):
    seed.reset(conn)
    values = conn.execute(select(db.deal.c.value_cents)).scalars().all()
    assert min(values) >= 15_000_00 and max(values) <= 900_000_00
    late = count(conn, db.deal, db.deal.c.stage.in_(["new", "qualified", "proposal", "negotiation"]),
                 db.deal.c.close_date < today())
    assert late in (4, 5)


def test_seed_follow_ups(conn):
    seed.reset(conn)
    undone = (db.activity.c.follow_up_date.is_not(None), db.activity.c.done.is_(False))
    overdue = count(conn, db.activity, *undone, db.activity.c.follow_up_date < today())
    due = count(conn, db.activity, *undone, db.activity.c.follow_up_date >= today(),
                db.activity.c.follow_up_date <= today() + timedelta(days=14))
    assert overdue == 4 and due == 8


def test_seed_deal_contacts_belong_to_the_deal_organization(conn):
    seed.reset(conn)
    bad = count(conn, db.deal.join(db.contact, db.deal.c.contact_id == db.contact.c.id),
                db.deal.c.organization_id != db.contact.c.organization_id)
    assert bad == 0


def test_seed_has_activities_left_at_an_old_organization(conn):
    seed.reset(conn)
    left = count(conn, db.activity.join(db.contact, db.activity.c.contact_id == db.contact.c.id),
                 db.activity.c.organization_id != db.contact.c.organization_id)
    assert left >= 1


def test_seed_runs_twice_and_reset_restores_the_sample(conn):
    seed.reset(conn)
    conn.execute(db.activity.delete())
    conn.execute(db.deal.delete())
    seed.reset(conn)
    seed.reset(conn)
    assert count(conn, db.deal) == 45 and count(conn, db.activity) == 100


def test_a_new_database_is_seeded_at_startup(client, tmp_path, monkeypatch):
    from fastapi.testclient import TestClient
    from app.main import app

    monkeypatch.setenv("ACCOUNTABLE_DB", str(tmp_path / "fresh.db"))
    with TestClient(app):
        pass
    with db.get_engine().connect() as c:
        assert count(c, db.deal) == 45
