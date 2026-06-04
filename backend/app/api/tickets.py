from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.ticket import Ticket, TicketStatus, TicketComment
from app.schemas.ticket import TicketCreate, TicketOut, TicketStatusUpdate, CommentCreate

router = APIRouter()


@router.get("", response_model=list[TicketOut])
async def list_tickets(db: AsyncSession = Depends(get_db), current: dict = Depends(get_current_user)):
    query = select(Ticket).order_by(Ticket.created_at.desc())
    if current["role"] == "end_user":
        query = query.where(Ticket.created_by == current["sub"])
    result = await db.execute(query)
    return result.scalars().all()


@router.post("", response_model=TicketOut, status_code=201)
async def create_ticket(body: TicketCreate, db: AsyncSession = Depends(get_db), current: dict = Depends(get_current_user)):
    ticket = Ticket(**body.model_dump(), created_by=current["sub"])
    db.add(ticket)
    await db.commit()
    await db.refresh(ticket)
    return ticket


@router.get("/{ticket_id}", response_model=TicketOut)
async def get_ticket(ticket_id: str, db: AsyncSession = Depends(get_db), current: dict = Depends(get_current_user)):
    ticket = await _get_or_404(db, ticket_id)
    if current["role"] == "end_user" and ticket.created_by != current["sub"]:
        raise HTTPException(status_code=403, detail="Access denied")
    return ticket


@router.patch("/{ticket_id}/status", response_model=TicketOut)
async def update_status(ticket_id: str, body: TicketStatusUpdate, db: AsyncSession = Depends(get_db), current: dict = Depends(get_current_user)):
    if current["role"] == "end_user":
        raise HTTPException(status_code=403, detail="Technicians and admins only")
    ticket = await _get_or_404(db, ticket_id)
    ticket.status = body.status
    if body.status == TicketStatus.resolved:
        ticket.resolved_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(ticket)
    return ticket


@router.post("/{ticket_id}/comments", status_code=201)
async def add_comment(ticket_id: str, body: CommentCreate, db: AsyncSession = Depends(get_db), current: dict = Depends(get_current_user)):
    await _get_or_404(db, ticket_id)
    comment = TicketComment(ticket_id=ticket_id, author_id=current["sub"], body=body.body)
    db.add(comment)
    await db.commit()
    return {"id": comment.id}


async def _get_or_404(db: AsyncSession, ticket_id: str) -> Ticket:
    result = await db.execute(select(Ticket).where(Ticket.id == ticket_id))
    ticket = result.scalar_one_or_none()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket
