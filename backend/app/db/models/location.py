from __future__ import annotations

from typing import List, TYPE_CHECKING

from sqlalchemy import Boolean, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.models import Base, TimestampMixin

if TYPE_CHECKING:  # pragma: no cover
    from app.db.models.batch import Batch


class Warehouse(Base, TimestampMixin):
    __tablename__ = "warehouses"
    __table_args__ = (UniqueConstraint("code"),)

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(32), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    address: Mapped[str | None] = mapped_column(String(512))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    zones: Mapped[List[Zone]] = relationship(back_populates="warehouse")


class Zone(Base, TimestampMixin):
    __tablename__ = "zones"
    __table_args__ = (UniqueConstraint("warehouse_id", "code"),)

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    warehouse_id: Mapped[int] = mapped_column(ForeignKey("warehouses.id", ondelete="CASCADE"))
    code: Mapped[str] = mapped_column(String(32), nullable=False)
    description: Mapped[str | None] = mapped_column(String(255))

    warehouse: Mapped[Warehouse] = relationship(back_populates="zones")
    racks: Mapped[List[Rack]] = relationship(back_populates="zone")


class Rack(Base, TimestampMixin):
    __tablename__ = "racks"
    __table_args__ = (UniqueConstraint("zone_id", "code"),)

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    zone_id: Mapped[int] = mapped_column(ForeignKey("zones.id", ondelete="CASCADE"))
    code: Mapped[str] = mapped_column(String(32), nullable=False)
    description: Mapped[str | None] = mapped_column(String(255))

    zone: Mapped[Zone] = relationship(back_populates="racks")
    bins: Mapped[List[BinLocation]] = relationship(back_populates="rack")


class BinLocation(Base, TimestampMixin):
    __tablename__ = "bin_locations"
    __table_args__ = (UniqueConstraint("rack_id", "code"),)

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    rack_id: Mapped[int] = mapped_column(ForeignKey("racks.id", ondelete="CASCADE"))
    code: Mapped[str] = mapped_column(String(32), nullable=False)
    capacity: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    occupied_capacity: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="available")

    rack: Mapped[Rack] = relationship(back_populates="bins")
    batches: Mapped[List["Batch"]] = relationship(back_populates="location")
