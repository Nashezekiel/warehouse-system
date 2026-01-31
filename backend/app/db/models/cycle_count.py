from __future__ import annotations

from datetime import datetime
from typing import List

from sqlalchemy import DateTime, ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.models import Base, TimestampMixin


class CycleCountSession(Base, TimestampMixin):
    __tablename__ = "cycle_count_sessions"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    reference: Mapped[str] = mapped_column(String(64), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="scheduled")
    scheduled_at: Mapped[datetime | None] = mapped_column(DateTime)
    executed_at: Mapped[datetime | None] = mapped_column(DateTime)
    created_by: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))

    lines: Mapped[List[CycleCountLine]] = relationship(
        back_populates="session",
        cascade="all, delete-orphan",
    )


class CycleCountLine(Base, TimestampMixin):
    __tablename__ = "cycle_count_lines"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    session_id: Mapped[int] = mapped_column(ForeignKey("cycle_count_sessions.id", ondelete="CASCADE"))
    bin_id: Mapped[int] = mapped_column(ForeignKey("bin_locations.id", ondelete="SET NULL"))
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"))
    system_qty: Mapped[float] = mapped_column(Numeric(14, 4), nullable=False)
    counted_qty: Mapped[float] = mapped_column(Numeric(14, 4), nullable=False, default=0)
    variance: Mapped[float] = mapped_column(Numeric(14, 4), nullable=False, default=0)

    session: Mapped[CycleCountSession] = relationship(back_populates="lines")
