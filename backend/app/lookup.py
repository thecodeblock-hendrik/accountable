"""Small query helpers shared by the routes."""

from fastapi import HTTPException
from sqlalchemy import Table, select
from sqlalchemy.engine import Connection


def get_or_404(conn: Connection, table: Table, record_id: int, label: str) -> dict:
    row = conn.execute(select(table).where(table.c.id == record_id)).mappings().first()
    if row is None:
        raise HTTPException(404, f"{label} not found.")
    return dict(row)
