from datetime import date, datetime
from pydantic import BaseModel

from app.models.asset import AssetType, AssetStatus


class AssetCreate(BaseModel):
    name: str
    asset_type: AssetType
    status: AssetStatus = AssetStatus.active
    serial_number: str | None = None
    manufacturer: str | None = None
    model: str | None = None
    assigned_user_id: str | None = None
    purchase_date: date | None = None
    warranty_expiry: date | None = None
    notes: str | None = None
    license_count: int | None = None
    license_expiry: date | None = None


class AssetUpdate(BaseModel):
    name: str | None = None
    status: AssetStatus | None = None
    assigned_user_id: str | None = None
    notes: str | None = None


class AssetOut(BaseModel):
    model_config = {"from_attributes": True}

    id: str
    name: str
    asset_type: AssetType
    status: AssetStatus
    serial_number: str | None
    manufacturer: str | None
    model: str | None
    assigned_user_id: str | None
    warranty_expiry: date | None
    created_at: datetime
    updated_at: datetime
