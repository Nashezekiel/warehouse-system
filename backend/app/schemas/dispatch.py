from __future__ import annotations

from datetime import datetime
from typing import List

from pydantic import BaseModel

from app.schemas.common import ORMBase


class DispatchLineBase(BaseModel):
    sku: str
    quantity: float
    uom: str = "pcs"
    batch_no: str | None = None
    tracking_code: str | None = None


class DispatchLineCreate(DispatchLineBase):
    pass


class DispatchLineRead(DispatchLineBase, ORMBase):
    pass


class DispatchOrderBase(BaseModel):
    reference: str
    carrier: str | None = None
    status: str = "scheduled"
    booked_at: datetime | None = None


class DispatchOrderCreate(DispatchOrderBase):
    lines: List[DispatchLineCreate] = []


class DispatchOrderRead(DispatchOrderBase, ORMBase):
    lines: List[DispatchLineRead] = []
