"""Request and response models."""

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class OrganizationIn(BaseModel):
    name: str = Field(min_length=1)
    website: str = ""
    industry: str = ""
    notes: str = ""


class OrganizationOut(OrganizationIn):
    model_config = ConfigDict(from_attributes=True)
    id: int
    contact_count: int = 0
    deal_count: int = 0


class DeletionImpact(BaseModel):
    """What a delete would do, for the confirmation dialog."""

    can_delete: bool
    message: str
    activity_count: int = 0


Status = Literal["lead", "qualified", "customer"]


class ContactIn(BaseModel):
    name: str = Field(min_length=1)
    email: str = ""
    phone: str = ""
    job_title: str = ""
    organization_id: int
    status: Status = "lead"


class ContactOut(ContactIn):
    id: int
    organization_name: str
    deal_count: int = 0


Stage = Literal["new", "qualified", "proposal", "negotiation", "won", "lost"]


class DealIn(BaseModel):
    name: str = Field(min_length=1)
    organization_id: int
    contact_id: int
    stage: Stage = "new"
    value_cents: int = Field(ge=0)
    probability: int | None = Field(default=None, ge=0, le=100)
    close_date: date


class DealOut(BaseModel):
    id: int
    name: str
    organization_id: int
    organization_name: str
    contact_id: int
    contact_name: str
    stage: Stage
    value_cents: int
    probability: int
    expected_revenue_cents: int
    close_date: date
    is_late: bool
    position: int


class ActivityIn(BaseModel):
    """A note, call or email logged on a contact or a deal (exactly one of the two)."""

    kind: Literal["note", "call", "email"]
    contact_id: int | None = None
    deal_id: int | None = None
    description: str = Field(min_length=1)
    occurred_on: date | None = None
    follow_up_date: date | None = None


class ActivityEdit(BaseModel):
    kind: Literal["note", "call", "email"]
    description: str = Field(min_length=1)
    occurred_on: date
    follow_up_date: date | None = None


class ActivityOut(BaseModel):
    id: int
    kind: str
    contact_id: int | None
    contact_name: str | None
    deal_id: int | None
    deal_name: str | None
    organization_id: int
    organization_name: str
    description: str
    occurred_at: datetime
    follow_up_date: date | None
    done: bool
    is_automatic: bool


class MoveIn(BaseModel):
    """`index` counts from 0 in the target column after the card is taken out of its old place."""

    stage: Stage
    index: int = Field(ge=0)


class Card(BaseModel):
    id: int
    name: str
    organization_id: int
    organization_name: str
    contact_id: int
    contact_name: str
    stage: Stage
    value_cents: int
    probability: int
    close_date: date
    is_late: bool
    follow_up_date: date | None


class Column(BaseModel):
    stage: Stage
    count: int
    value_cents: int
    expected_revenue_cents: int
    cards: list[Card]


class BoardTotals(BaseModel):
    open_value_cents: int
    expected_revenue_cents: int
    open_count: int
    open_value_by_stage: dict[str, int]


class Pipeline(BaseModel):
    today: date
    totals: BoardTotals
    columns: list[Column]
