from __future__ import annotations

from datetime import date
from typing import Optional

from pydantic import BaseModel

from app.schemas.common import ORMBase


class BatchBase(BaseModel):
    product_id: int
    batch_no: str
    lot_number: Optional[str] = None
    manufacture_date: Optional[date] = None
    expiry_date: Optional[date] = None
    quality_status: str = "pending"
    quantity_on_hand: float = 0
    reserved_quantity: float = 0
    location_id: Optional[int] = None
    temperature: Optional[float] = None


class BatchCreate(BatchBase):
    pass


class BatchRead(BatchBase, ORMBase):
    pass
