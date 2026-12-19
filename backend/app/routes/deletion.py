from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.engine import Connection

from app import db
from app.impact import contact_impact, deal_impact, organization_impact
from app.lookup import get_or_404
from app.schemas import DeletionImpact

router = APIRouter(tags=["deletion"])


@router.get("/deletion-impact/{kind}/{record_id}", response_model=DeletionImpact)
def deletion_impact(kind: str, record_id: int, conn: Connection = Depends(db.get_conn)):
    if kind == "organization":
        return organization_impact(conn, get_or_404(conn, db.organization, record_id, "Organization"))
    if kind == "contact":
        return contact_impact(conn, get_or_404(conn, db.contact, record_id, "Contact"))
    if kind == "deal":
        return deal_impact(conn, get_or_404(conn, db.deal, record_id, "Deal"))
    raise HTTPException(404, "Unknown kind of record.")
