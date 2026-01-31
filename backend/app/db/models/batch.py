from __future__ import annotations

from datetime import date
from typing import TYPE_CHECKING

from sqlalchemy import Date, Float, ForeignKey, Numeric, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.models import Base, TimestampMixin

if TYPE_CHECKING:  # pragma: no cover
    from app.db.models.location import BinLocation
    from app.db.models.product import Product


class Batch(Base, TimestampMixin):
    __tablename__ = "batches"
    __table_args__ = (UniqueConstraint("product_id", "batch_no"),)

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"))
    batch_no: Mapped[str] = mapped_column(String(64), nullable=False)
    lot_number: Mapped[str | None] = mapped_column(String(64))
    manufacture_date: Mapped[date | None] = mapped_column(Date)
    expiry_date: Mapped[date | None] = mapped_column(Date)
    quality_status: Mapped[str] = mapped_column(String(32), default="pending")
    quantity_on_hand: Mapped[float] = mapped_column(Numeric(14, 4), default=0)
    reserved_quantity: Mapped[float] = mapped_column(Numeric(14, 4), default=0)
    location_id: Mapped[int | None] = mapped_column(ForeignKey("bin_locations.id"))
    temperature: Mapped[float | None] = mapped_column(Float)

    product: Mapped["Product"] = relationship(back_populates="batches")
    location: Mapped["BinLocation | None"] = relationship(back_populates="batches")
    ledger_entries: Mapped[list["StockLedger"]] = relationship(back_populates="batch")
