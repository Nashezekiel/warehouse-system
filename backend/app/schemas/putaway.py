from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel

from app.schemas.common import ORMBase


class PutawayAssignmentBase(BaseModel):
    batch_id: int
    source_bin_id: Optional[int] = None
    target_bin_id: int
    quantity: float
    uom: str = "pcs"


class PutawayAssignmentCreate(PutawayAssignmentBase):
    pass


class PutawayAssignmentRead(PutawayAssignmentBase, ORMBase):
    pass


class PutawayTaskBase(BaseModel):
    receipt_id: Optional[int] = None
    status: str = "pending"
    priority: str = "normal"
    scheduled_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None


class PutawayTaskCreate(PutawayTaskBase):
    assignments: List[PutawayAssignmentCreate] = []


class PutawayTaskRead(PutawayTaskBase, ORMBase):
    assignments: List[PutawayAssignmentRead] = []
