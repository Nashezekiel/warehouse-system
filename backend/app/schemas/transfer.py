from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel

from app.schemas.common import ORMBase


class TransferLineBase(BaseModel):
    product_id: int
    batch_id: Optional[int] = None
    source_bin_id: int
    target_bin_id: int
    quantity: float
    uom: str = "pcs"


class TransferLineCreate(TransferLineBase):
    pass


class TransferLineRead(TransferLineBase, ORMBase):
    pass


class TransferBase(BaseModel):
    reference: str
    status: str = "draft"
    requested_by: Optional[int] = None


class TransferCreate(TransferBase):
    lines: List[TransferLineCreate] = []


class TransferRead(TransferBase, ORMBase):
    lines: List[TransferLineRead] = []
