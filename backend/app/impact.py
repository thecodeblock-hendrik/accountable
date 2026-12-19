"""What deleting a record would do, following R1 to R4."""

from sqlalchemy import func, select
from sqlalchemy.engine import Connection

from app import db
from app.rules import plural
from app.schemas import DeletionImpact


def count_where(conn: Connection, table, *where) -> int:
    return conn.execute(select(func.count()).select_from(table).where(*where)).scalar_one()


def organization_counts(conn: Connection, org_id: int) -> tuple[int, int]:
    contacts = count_where(conn, db.contact, db.contact.c.organization_id == org_id)
    deals = count_where(conn, db.deal, db.deal.c.organization_id == org_id)
    return contacts, deals


def organization_impact(conn: Connection, org: dict) -> DeletionImpact:
    contacts, deals = organization_counts(conn, org["id"])
    parts = [plural(n, w) for n, w in ((contacts, "contact"), (deals, "deal")) if n]
    if parts:
        message = f"{org['name']} still has {' and '.join(parts)}. Remove them first."
        return DeletionImpact(can_delete=False, message=message)
    activities = count_where(conn, db.activity, db.activity.c.organization_id == org["id"])
    if activities:
        message = (f"{org['name']} still has {plural(activities, 'activity')} from contacts or deals "
                   "that have since moved, so it can't be deleted.")
        return DeletionImpact(can_delete=False, message=message)
    return DeletionImpact(can_delete=True, message=f"{org['name']} will be deleted.")


def contact_deals(conn: Connection, contact_id: int) -> list[str]:
    rows = conn.execute(select(db.deal.c.name).where(db.deal.c.contact_id == contact_id).order_by(db.deal.c.name))
    return list(rows.scalars())


def contact_impact(conn: Connection, contact: dict) -> DeletionImpact:
    deals = contact_deals(conn, contact["id"])
    if deals:
        message = f"{contact['name']} still has {plural(len(deals), 'deal')}: {', '.join(deals)}. Remove them first."
        return DeletionImpact(can_delete=False, message=message)
    activities = count_where(conn, db.activity, db.activity.c.contact_id == contact["id"])
    message = f"{contact['name']} will be deleted"
    if activities:
        message += f" along with {plural(activities, 'activity')}"
    return DeletionImpact(can_delete=True, message=message + ".", activity_count=activities)


def deal_impact(conn: Connection, deal: dict) -> DeletionImpact:
    activities = count_where(conn, db.activity, db.activity.c.deal_id == deal["id"])
    message = f"{deal['name']} will be deleted"
    if activities:
        message += f" along with {plural(activities, 'activity')}"
    return DeletionImpact(can_delete=True, message=message + ".", activity_count=activities)
