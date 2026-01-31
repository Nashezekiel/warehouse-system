from __future__ import annotations

from typing import List

from sqlalchemy import Boolean, ForeignKey, Numeric, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.models import Base, TimestampMixin


class Product(Base, TimestampMixin):
    __tablename__ = "products"
    __table_args__ = (UniqueConstraint("sku"),)

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    sku: Mapped[str] = mapped_column(String(64), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(String(512))
    category: Mapped[str | None] = mapped_column(String(128))
    uom: Mapped[str] = mapped_column(String(32), nullable=False, default="pcs")
    weight: Mapped[float | None] = mapped_column(Numeric(10, 3))
    volume: Mapped[float | None] = mapped_column(Numeric(10, 3))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    packaging_units: Mapped[List[PackagingUnit]] = relationship(
        "PackagingUnit",
        back_populates="product",
        cascade="all, delete-orphan",
    )
    batches: Mapped[List["Batch"]] = relationship("Batch", back_populates="product")
    stock_ledger_entries: Mapped[List["StockLedger"]] = relationship(
        "StockLedger", back_populates="product"
    )


class PackagingUnit(Base, TimestampMixin):
    __tablename__ = "packaging_units"
    __table_args__ = (UniqueConstraint("product_id", "label"),)

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"))
    label: Mapped[str] = mapped_column(String(50), nullable=False)
    quantity: Mapped[int] = mapped_column(nullable=False)

    product: Mapped[Product] = relationship("Product", back_populates="packaging_units")
