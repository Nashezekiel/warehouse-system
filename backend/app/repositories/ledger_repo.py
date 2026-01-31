from __future__ import annotations

from sqlalchemy.orm import Session

from app.db.models.stock_ledger import StockLedger


class LedgerRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self, limit: int = 100) -> list[StockLedger]:
        return (
            self.db.query(StockLedger)
            .order_by(StockLedger.occurred_at.desc())
            .limit(limit)
            .all()
        )

    def create_many(self, entries: list[StockLedger]) -> list[StockLedger]:
        if not entries:
            return []
        self.db.add_all(entries)
        self.db.commit()
        for entry in entries:
            self.db.refresh(entry)
        return entries
