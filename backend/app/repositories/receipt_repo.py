from __future__ import annotations

from sqlalchemy.orm import Session

from app.db.models.receipt import Receipt


class ReceiptRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self, limit: int = 100) -> list[Receipt]:
        return (
            self.db.query(Receipt)
            .order_by(Receipt.created_at.desc())
            .limit(limit)
            .all()
        )

    def create(self, receipt: Receipt) -> Receipt:
        self.db.add(receipt)
        self.db.commit()
        self.db.refresh(receipt)
        return receipt
