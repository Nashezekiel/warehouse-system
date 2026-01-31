from __future__ import annotations

from sqlalchemy.orm import Session

from app.db.models.batch import Batch


class BatchRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self, *, product_id: int | None = None) -> list[Batch]:
        query = self.db.query(Batch)
        if product_id is not None:
            query = query.filter(Batch.product_id == product_id)
        return query.all()

    def get(self, batch_id: int) -> Batch | None:
        return self.db.get(Batch, batch_id)
