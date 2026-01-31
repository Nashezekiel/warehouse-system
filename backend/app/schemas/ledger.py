from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel

from app.schemas.common import ORMBase


class StockLedgerBase(BaseModel):
    product_id: int
    batch_id: Optional[int] = None
    location_id: Optional[int] = None
    quantity: float
    uom: str
    txn_type: str
    reference_id: Optional[str] = None
    reference_type: Optional[str] = None
    occurred_at: Optional[datetime] = None
    user_id: Optional[int] = None


class StockLedgerCreate(StockLedgerBase):
    pass


class StockLedgerRead(StockLedgerBase, ORMBase):
    pass
