from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel

from app.schemas.common import ORMBase


class CycleCountLineBase(BaseModel):
    bin_id: int
    product_id: int
    system_qty: float
    counted_qty: float = 0
    variance: float = 0


class CycleCountLineCreate(CycleCountLineBase):
    pass


class CycleCountLineRead(CycleCountLineBase, ORMBase):
    pass


class CycleCountSessionBase(BaseModel):
    reference: str
    status: str = "scheduled"
    scheduled_at: Optional[datetime] = None
    executed_at: Optional[datetime] = None
    created_by: Optional[int] = None


class CycleCountSessionCreate(CycleCountSessionBase):
    lines: List[CycleCountLineCreate] = []


class CycleCountSessionRead(CycleCountSessionBase, ORMBase):
    lines: List[CycleCountLineRead] = []
