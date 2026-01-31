from __future__ import annotations

from datetime import datetime
from typing import List

from sqlalchemy import DateTime, ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.models import Base, TimestampMixin


class Transfer(Base, TimestampMixin):
    __tablename__ = "transfers"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    reference: Mapped[str] = mapped_column(String(64), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="draft")
    requested_by: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    scheduled_at: Mapped[datetime | None] = mapped_column(DateTime)

    lines: Mapped[List[TransferLine]] = relationship(
        back_populates="transfer",
        cascade="all, delete-orphan",
    )


class TransferLine(Base, TimestampMixin):
    __tablename__ = "transfer_lines"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    transfer_id: Mapped[int] = mapped_column(ForeignKey("transfers.id", ondelete="CASCADE"))
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"))
    batch_id: Mapped[int | None] = mapped_column(ForeignKey("batches.id", ondelete="SET NULL"))
    source_bin_id: Mapped[int] = mapped_column(ForeignKey("bin_locations.id", ondelete="SET NULL"))
    target_bin_id: Mapped[int] = mapped_column(ForeignKey("bin_locations.id", ondelete="SET NULL"))
    quantity: Mapped[float] = mapped_column(Numeric(14, 4), nullable=False)
    uom: Mapped[str] = mapped_column(String(32), nullable=False, default="pcs")

    transfer: Mapped[Transfer] = relationship(back_populates="lines")
