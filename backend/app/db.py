"""Engine and table definitions (SQLAlchemy Core)."""

import os
from functools import lru_cache
from pathlib import Path

from fastapi import Depends
from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    create_engine,
    event,
)
from sqlalchemy.engine import Engine

metadata = MetaData()

organization = Table(
    "organization",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String, nullable=False),
    Column("website", String, nullable=False, default=""),
    Column("industry", String, nullable=False, default=""),
    Column("notes", Text, nullable=False, default=""),
)

contact = Table(
    "contact",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String, nullable=False),
    Column("email", String, nullable=False, default=""),
    Column("phone", String, nullable=False, default=""),
    Column("job_title", String, nullable=False, default=""),
    Column("organization_id", ForeignKey("organization.id"), nullable=False),
    Column("status", String, nullable=False, default="lead"),
    CheckConstraint("status in ('lead', 'qualified', 'customer')"),
    Index("ix_contact_organization", "organization_id"),
)

deal = Table(
    "deal",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String, nullable=False),
    Column("organization_id", ForeignKey("organization.id"), nullable=False),
    Column("contact_id", ForeignKey("contact.id"), nullable=False),
    Column("stage", String, nullable=False, default="new"),
    Column("value_cents", Integer, nullable=False),
    Column("probability", Integer, nullable=False),
    Column("close_date", Date, nullable=False),
    Column("position", Integer, nullable=False, default=0),
    CheckConstraint("stage in ('new','qualified','proposal','negotiation','won','lost')"),
    CheckConstraint("value_cents >= 0"),
    CheckConstraint("probability between 0 and 100"),
    Index("ix_deal_organization", "organization_id"),
    Index("ix_deal_contact", "contact_id"),
    Index("ix_deal_stage_position", "stage", "position"),
)

activity = Table(
    "activity",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("kind", String, nullable=False),
    Column("contact_id", ForeignKey("contact.id")),
    Column("deal_id", ForeignKey("deal.id")),
    Column("organization_id", ForeignKey("organization.id"), nullable=False),
    Column("description", Text, nullable=False),
    Column("occurred_at", DateTime, nullable=False),
    Column("follow_up_date", Date),
    Column("done", Boolean, nullable=False, default=False),
    CheckConstraint("kind in ('note','call','email','stage_change','status_change')"),
    CheckConstraint("(contact_id is null) != (deal_id is null)"),
    Index("ix_activity_contact", "contact_id"),
    Index("ix_activity_deal", "deal_id"),
    Index("ix_activity_organization", "organization_id"),
    Index("ix_activity_occurred_at", "occurred_at"),
    Index("ix_activity_follow_up_date", "follow_up_date"),
)


def db_path() -> str:
    return os.environ.get("ACCOUNTABLE_DB", "data/accountable.db")


@lru_cache
def _engine_for(path: str) -> Engine:
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    engine = create_engine(f"sqlite:///{path}")

    @event.listens_for(engine, "connect")
    def foreign_keys_on(dbapi_connection, _record):
        dbapi_connection.execute("PRAGMA foreign_keys=ON")

    return engine


def get_engine() -> Engine:
    """The engine for the current ACCOUNTABLE_DB, created on first use."""
    return _engine_for(db_path())


def init_db() -> bool:
    """Create the tables. Returns True when the database file was new."""
    is_new = not Path(db_path()).exists()
    metadata.create_all(get_engine())
    return is_new


def get_conn():
    """FastAPI dependency: one transaction per request."""
    with get_engine().begin() as conn:
        yield conn


# scope="function" commits before the response is sent, not after.
CONN = Depends(get_conn, scope="function")
