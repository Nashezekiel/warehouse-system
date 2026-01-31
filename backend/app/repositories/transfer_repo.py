from __future__ import annotations

from sqlalchemy.orm import Session

from app.db.models.transfer import Transfer


class TransferRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self, limit: int = 50) -> list[Transfer]:
        return (
            self.db.query(Transfer)
            .order_by(Transfer.created_at.desc())
            .limit(limit)
            .all()
        )

    def create(self, transfer: Transfer) -> Transfer:
        self.db.add(transfer)
        self.db.commit()
        self.db.refresh(transfer)
        return transfer
