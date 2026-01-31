from __future__ import annotations

from datetime import datetime
from typing import List

from sqlalchemy import Date, DateTime, ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.models import Base, TimestampMixin


class Receipt(Base, TimestampMixin):
    __tablename__ = "receipts"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    reference: Mapped[str] = mapped_column(String(64), nullable=False)
    supplier_id: Mapped[int | None] = mapped_column(ForeignKey("suppliers.id", ondelete="SET NULL"))
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="pending")
    received_at: Mapped[datetime | None] = mapped_column(DateTime)

    lines: Mapped[List[ReceiptLine]] = relationship(
        back_populates="receipt",
        cascade="all, delete-orphan",
    )
    qc_checks: Mapped[List[QCCheck]] = relationship(
        back_populates="receipt",
        cascade="all, delete-orphan",
    )


class ReceiptLine(Base, TimestampMixin):
    __tablename__ = "receipt_lines"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    receipt_id: Mapped[int] = mapped_column(ForeignKey("receipts.id", ondelete="CASCADE"))
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"))
    expected_qty: Mapped[float] = mapped_column(Numeric(14, 4), nullable=False)
    received_qty: Mapped[float] = mapped_column(Numeric(14, 4), nullable=False, default=0)
    uom: Mapped[str] = mapped_column(String(32), nullable=False, default="pcs")
    batch_no: Mapped[str | None] = mapped_column(String(64))
    expiry_date: Mapped[datetime | None] = mapped_column(Date)

    receipt: Mapped[Receipt] = relationship(back_populates="lines")


class QCCheck(Base, TimestampMixin):
    __tablename__ = "qc_checks"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    receipt_id: Mapped[int] = mapped_column(ForeignKey("receipts.id", ondelete="CASCADE"))
    check_type: Mapped[str] = mapped_column(String(64), nullable=False)
    result: Mapped[str] = mapped_column(String(32), nullable=False)
    notes: Mapped[str | None] = mapped_column(String(512))

    receipt: Mapped[Receipt] = relationship(back_populates="qc_checks")
