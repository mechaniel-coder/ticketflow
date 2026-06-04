import uuid
import enum
from datetime import datetime

from sqlalchemy import String, Text, Enum as SAEnum, Date, Integer, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class AssetType(str, enum.Enum):
    desktop = "desktop"
    laptop = "laptop"
    server = "server"
    phone = "phone"
    network = "network"
    peripheral = "peripheral"
    software_license = "software_license"
    other = "other"


class AssetStatus(str, enum.Enum):
    active = "active"
    in_repair = "in_repair"
    retired = "retired"
    storage = "storage"


class Asset(Base):
    __tablename__ = "assets"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    asset_type: Mapped[AssetType] = mapped_column(SAEnum(AssetType), nullable=False)
    status: Mapped[AssetStatus] = mapped_column(SAEnum(AssetStatus), default=AssetStatus.active)
    serial_number: Mapped[str | None] = mapped_column(String(255), nullable=True, unique=True)
    manufacturer: Mapped[str | None] = mapped_column(String(255), nullable=True)
    model: Mapped[str | None] = mapped_column(String(255), nullable=True)
    assigned_user_id: Mapped[str | None] = mapped_column(String, nullable=True)
    purchase_date: Mapped[datetime | None] = mapped_column(Date, nullable=True)  # type: ignore[assignment]
    warranty_expiry: Mapped[datetime | None] = mapped_column(Date, nullable=True)  # type: ignore[assignment]
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    license_count: Mapped[int | None] = mapped_column(Integer, nullable=True)
    license_expiry: Mapped[datetime | None] = mapped_column(Date, nullable=True)  # type: ignore[assignment]
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
