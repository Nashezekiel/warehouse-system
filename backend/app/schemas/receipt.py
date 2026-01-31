from __future__ import annotations

from datetime import date, datetime
from typing import List, Optional

from pydantic import BaseModel

from app.schemas.common import ORMBase


class ReceiptLineBase(BaseModel):
    product_id: int
    expected_qty: float
    received_qty: float = 0
    uom: str = "pcs"
    batch_no: Optional[str] = None
    expiry_date: Optional[date] = None


class ReceiptLineCreate(ReceiptLineBase):
    pass


class ReceiptLineRead(ReceiptLineBase, ORMBase):
    pass


class QCCheckBase(BaseModel):
    check_type: str
    result: str
    notes: Optional[str] = None


class QCCheckCreate(QCCheckBase):
    pass


class QCCheckRead(QCCheckBase, ORMBase):
    pass


class ReceiptBase(BaseModel):
    reference: str
    supplier_id: Optional[int] = None
    status: str = "pending"
    received_at: Optional[datetime] = None


class ReceiptCreate(ReceiptBase):
    lines: List[ReceiptLineCreate] = []
    qc_checks: List[QCCheckCreate] = []


class ReceiptRead(ReceiptBase, ORMBase):
    lines: List[ReceiptLineRead] = []
    qc_checks: List[QCCheckRead] = []
