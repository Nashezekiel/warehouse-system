from __future__ import annotations

from sqlalchemy.orm import Session

from app.db.models.pick_order import PickOrder


class PickRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self, limit: int = 50) -> list[PickOrder]:
        return (
            self.db.query(PickOrder)
            .order_by(PickOrder.created_at.desc())
            .limit(limit)
            .all()
        )

    def create(self, order: PickOrder) -> PickOrder:
        self.db.add(order)
        self.db.commit()
        self.db.refresh(order)
        return order
