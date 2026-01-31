from __future__ import annotations

from typing import Optional

from pydantic import BaseModel

from app.schemas.common import ORMBase


class PackagingUnitBase(BaseModel):
    label: str
    quantity: int


class PackagingUnitCreate(PackagingUnitBase):
    pass


class PackagingUnitRead(PackagingUnitBase, ORMBase):
    pass


class ProductBase(BaseModel):
    sku: str
    name: str
    description: Optional[str] = None
    category: Optional[str] = None
    uom: str = "pcs"
    weight: Optional[float] = None
    volume: Optional[float] = None
    is_active: bool = True


class ProductCreate(ProductBase):
    packaging_units: list[PackagingUnitCreate] | None = None


class ProductRead(ProductBase, ORMBase):
    packaging_units: list[PackagingUnitRead] = []
