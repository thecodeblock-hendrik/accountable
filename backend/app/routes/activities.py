from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import insert
from sqlalchemy.engine import Connection

from app import clock, db
from app.activity_queries import AUTOMATIC, present, timeline, with_names
from app.clock import today
from app.lookup import get_or_404
from app.schemas import ActivityEdit, ActivityIn, ActivityOut

router = APIRouter(tags=["activities"])
act = db.activity


def load(conn: Connection, activity_id: int) -> dict:
    row = conn.execute(with_names().where(act.c.id == activity_id)).mappings().first()
    if row is None:
        raise HTTPException(404, "Activity not found.")
    return present(row)


def user_activity(conn: Connection, activity_id: int) -> dict:
    """R12: only entries a person logged can be changed."""
    row = get_or_404(conn, act, activity_id, "Activity")
    if row["kind"] in AUTOMATIC:
        raise HTTPException(409, "This entry was added automatically and can't be changed.")
    return row


def stamped_organization(conn: Connection, body: ActivityIn) -> int:
    """R11: the activity records the organization its contact or deal belongs to right now."""
    if (body.contact_id is None) == (body.deal_id is None):
        raise HTTPException(422, "Log an activity on a contact or on a deal.")
    if body.contact_id is not None:
        return get_or_404(conn, db.contact, body.contact_id, "Contact")["organization_id"]
    return get_or_404(conn, db.deal, body.deal_id, "Deal")["organization_id"]


@router.post("/activities", response_model=ActivityOut, status_code=201)
def create_activity(body: ActivityIn, conn: Connection = Depends(db.get_conn)):
    values = body.model_dump(exclude={"occurred_on"})
    values["organization_id"] = stamped_organization(conn, body)
    values["occurred_at"] = clock.at(body.occurred_on or today())
    return load(conn, conn.execute(insert(act).values(**values)).inserted_primary_key[0])


@router.put("/activities/{activity_id}", response_model=ActivityOut)
def update_activity(activity_id: int, body: ActivityEdit, conn: Connection = Depends(db.get_conn)):
    current = user_activity(conn, activity_id)
    values = body.model_dump(exclude={"occurred_on"})
    if body.occurred_on != current["occurred_at"].date():
        values["occurred_at"] = clock.at(body.occurred_on)
    conn.execute(act.update().where(act.c.id == activity_id).values(**values))
    return load(conn, activity_id)


@router.delete("/activities/{activity_id}", status_code=204)
def delete_activity(activity_id: int, conn: Connection = Depends(db.get_conn)):
    user_activity(conn, activity_id)
    conn.execute(act.delete().where(act.c.id == activity_id))


@router.post("/activities/{activity_id}/done", response_model=ActivityOut)
def mark_done(activity_id: int, conn: Connection = Depends(db.get_conn)):
    row = user_activity(conn, activity_id)
    if row["follow_up_date"] is None:
        raise HTTPException(409, "This activity has no follow-up to mark done.")
    conn.execute(act.update().where(act.c.id == activity_id).values(done=True))
    return load(conn, activity_id)


@router.get("/organizations/{org_id}/timeline", response_model=list[ActivityOut])
def organization_timeline(org_id: int, conn: Connection = Depends(db.get_conn)):
    get_or_404(conn, db.organization, org_id, "Organization")
    return timeline(conn, act.c.organization_id == org_id)


@router.get("/contacts/{contact_id}/timeline", response_model=list[ActivityOut])
def contact_timeline(contact_id: int, conn: Connection = Depends(db.get_conn)):
    get_or_404(conn, db.contact, contact_id, "Contact")
    return timeline(conn, act.c.contact_id == contact_id)


@router.get("/deals/{deal_id}/timeline", response_model=list[ActivityOut])
def deal_timeline(deal_id: int, conn: Connection = Depends(db.get_conn)):
    get_or_404(conn, db.deal, deal_id, "Deal")
    return timeline(conn, act.c.deal_id == deal_id)
