from __future__ import annotations

from datetime import datetime

from sqlalchemy import Enum, ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.models import Base, TimestampMixin

LEDGER_TXN_TYPES = (
    "receipt",
    "putaway",
    "adjustment",
    "transfer",
    "reservation",
    "pick",
    "dispatch",
    "reversal",
)


class StockLedger(Base, TimestampMixin):
    __tablename__ = "stock_ledger"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"))
    batch_id: Mapped[int | None] = mapped_column(ForeignKey("batches.id", ondelete="SET NULL"))
    location_id: Mapped[int | None] = mapped_column(ForeignKey("bin_locations.id", ondelete="SET NULL"))
    quantity: Mapped[float] = mapped_column(Numeric(14, 4), nullable=False)
    uom: Mapped[str] = mapped_column(String(32), nullable=False)
    txn_type: Mapped[str] = mapped_column(String(32))
    reference_id: Mapped[str | None] = mapped_column(String(64))
    reference_type: Mapped[str | None] = mapped_column(String(64))
    occurred_at: Mapped[datetime] = mapped_column(default=datetime.utcnow)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))

    product: Mapped["Product"] = relationship("Product", back_populates="stock_ledger_entries")
    batch: Mapped["Batch | None"] = relationship("Batch", back_populates="ledger_entries")
    location: Mapped["BinLocation | None"] = relationship("BinLocation")
