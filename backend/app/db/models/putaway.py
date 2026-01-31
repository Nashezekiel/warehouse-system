from __future__ import annotations

from datetime import datetime
from typing import List

from sqlalchemy import DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.models import Base, TimestampMixin


class PutawayTask(Base, TimestampMixin):
    __tablename__ = "putaway_tasks"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    receipt_id: Mapped[int | None] = mapped_column(ForeignKey("receipts.id", ondelete="SET NULL"))
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="pending")
    priority: Mapped[str] = mapped_column(String(32), nullable=False, default="normal")
    scheduled_at: Mapped[datetime | None] = mapped_column(DateTime)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime)

    assignments: Mapped[List[PutawayAssignment]] = relationship(
        back_populates="task",
        cascade="all, delete-orphan",
    )


class PutawayAssignment(Base, TimestampMixin):
    __tablename__ = "putaway_assignments"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    task_id: Mapped[int] = mapped_column(ForeignKey("putaway_tasks.id", ondelete="CASCADE"))
    batch_id: Mapped[int] = mapped_column(ForeignKey("batches.id", ondelete="CASCADE"))
    source_bin_id: Mapped[int | None] = mapped_column(ForeignKey("bin_locations.id", ondelete="SET NULL"))
    target_bin_id: Mapped[int] = mapped_column(ForeignKey("bin_locations.id", ondelete="SET NULL"))
    quantity: Mapped[float] = mapped_column(nullable=False)
    uom: Mapped[str] = mapped_column(String(32), nullable=False, default="pcs")

    task: Mapped[PutawayTask] = relationship(back_populates="assignments")
