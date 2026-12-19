from fastapi import APIRouter, Depends
from sqlalchemy.engine import Connection

from app import db
from app.clock import today
from app.dashboard_figures import dashboard

router = APIRouter(tags=["dashboard"])


@router.get("/dashboard")
def read_dashboard(conn: Connection = Depends(db.get_conn)) -> dict:
    return dashboard(conn, today())
