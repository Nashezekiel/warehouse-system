from __future__ import annotations

from datetime import datetime
from typing import List

from pydantic import BaseModel

from app.schemas.common import ORMBase


class PickLineBase(BaseModel):
    sku: str
    quantity: float
    uom: str = "pcs"
    batch_no: str | None = None
    bin_code: str | None = None


class PickLineCreate(PickLineBase):
    pass


class PickLineRead(PickLineBase, ORMBase):
    pass


class PickOrderBase(BaseModel):
    reference: str
    status: str = "pending"
    priority: str = "normal"
    requested_at: datetime | None = None


class PickOrderCreate(PickOrderBase):
    lines: List[PickLineCreate] = []


class PickOrderRead(PickOrderBase, ORMBase):
    lines: List[PickLineRead] = []
