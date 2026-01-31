from __future__ import annotations

from datetime import datetime
from typing import List

from sqlalchemy import DateTime, ForeignKey, Numeric, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.models import Base, TimestampMixin


class PickOrder(Base, TimestampMixin):
    __tablename__ = "pick_orders"
    __table_args__ = (UniqueConstraint("reference"),)

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    reference: Mapped[str] = mapped_column(String(64), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="pending")
    priority: Mapped[str] = mapped_column(String(32), nullable=False, default="normal")
    requested_at: Mapped[datetime | None] = mapped_column(DateTime)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime)
    created_by: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))

    lines: Mapped[List[PickLine]] = relationship(
        back_populates="order",
        cascade="all, delete-orphan",
    )


class PickLine(Base, TimestampMixin):
    __tablename__ = "pick_lines"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("pick_orders.id", ondelete="CASCADE"))
    sku: Mapped[str] = mapped_column(String(64), nullable=False)
    quantity: Mapped[float] = mapped_column(Numeric(14, 4), nullable=False)
    uom: Mapped[str] = mapped_column(String(32), nullable=False, default="pcs")
    batch_no: Mapped[str | None] = mapped_column(String(64))
    bin_code: Mapped[str | None] = mapped_column(String(64))

    order: Mapped[PickOrder] = relationship(back_populates="lines")
