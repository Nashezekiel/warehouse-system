from __future__ import annotations

from typing import Sequence

from sqlalchemy.orm import Session

from app.db.models.pick_order import PickLine, PickOrder
from app.repositories.pick_repo import PickRepository
from app.schemas.picking import PickOrderCreate


class PickingService:
    def __init__(self, db: Session) -> None:
        self.repo = PickRepository(db)

    def list_orders(self, limit: int = 50) -> Sequence[PickOrder]:
        return self.repo.list(limit=limit)

    def create_order(self, payload: PickOrderCreate) -> PickOrder:
        order_data = payload.model_dump(exclude={"lines"})
        order = PickOrder(**order_data)
        order.lines = [PickLine(**line.model_dump()) for line in payload.lines]
        return self.repo.create(order)
