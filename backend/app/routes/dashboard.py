from fastapi import APIRouter
from sqlalchemy.engine import Connection

from app import db
from app.clock import today
from app.dashboard_figures import dashboard

router = APIRouter(tags=["dashboard"])


@router.get("/dashboard")
def read_dashboard(conn: Connection = db.CONN) -> dict:
    return dashboard(conn, today())
