from datetime import datetime
from pydantic import BaseModel

from app.models.ticket import TicketStatus, TicketPriority


class TicketCreate(BaseModel):
    title: str
    description: str
    priority: TicketPriority = TicketPriority.p3_medium
    asset_id: str | None = None


class TicketStatusUpdate(BaseModel):
    status: TicketStatus


class TicketAssign(BaseModel):
    assigned_to: str | None = None


class CommentCreate(BaseModel):
    body: str


class TicketOut(BaseModel):
    model_config = {"from_attributes": True}

    id: str
    title: str
    description: str
    status: TicketStatus
    priority: TicketPriority
    created_by: str
    assigned_to: str | None
    asset_id: str | None
    created_at: datetime
    updated_at: datetime
    resolved_at: datetime | None
