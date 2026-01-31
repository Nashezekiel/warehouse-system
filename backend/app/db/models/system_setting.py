from __future__ import annotations

from sqlalchemy import JSON, Boolean, ForeignKey, Integer, Numeric, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.db.models import Base, TimestampMixin


class SystemSetting(Base, TimestampMixin):
    __tablename__ = "system_settings"
    __table_args__ = (UniqueConstraint("key"),)

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    key: Mapped[str] = mapped_column(String(100), nullable=False)
    label: Mapped[str] = mapped_column(String(255), nullable=False)
    section: Mapped[str] = mapped_column(String(50), nullable=False)
    field_type: Mapped[str] = mapped_column(String(32), nullable=False)
    value: Mapped[JSON] = mapped_column(JSON, nullable=False)
    options: Mapped[JSON | None] = mapped_column(JSON)
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False, default=0)


class UnitOfMeasure(Base, TimestampMixin):
    __tablename__ = "units_of_measure"
    __table_args__ = (UniqueConstraint("code"),)

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(32), nullable=False)
    name: Mapped[str] = mapped_column(String(128), nullable=False)
    category: Mapped[str] = mapped_column(String(64), nullable=False)


class StockRule(Base, TimestampMixin):
    __tablename__ = "stock_rules"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    sku: Mapped[str] = mapped_column(String(64), nullable=False, unique=True)
    min_level: Mapped[float] = mapped_column(Numeric(14, 4), nullable=False)
    max_level: Mapped[float] = mapped_column(Numeric(14, 4), nullable=False)
    reorder_qty: Mapped[float] = mapped_column(Numeric(14, 4), nullable=False)
    lead_time_days: Mapped[int] = mapped_column(Integer, nullable=False)
