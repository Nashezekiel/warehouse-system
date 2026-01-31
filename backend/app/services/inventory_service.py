from __future__ import annotations

from typing import Sequence

from sqlalchemy.orm import Session

from app.db.models.batch import Batch
from app.db.models.location import BinLocation, Warehouse
from app.db.models.stock_ledger import StockLedger
from app.repositories.batch_repo import BatchRepository
from app.repositories.ledger_repo import LedgerRepository
from app.repositories.location_repo import LocationRepository


class InventoryService:
    def __init__(self, db: Session) -> None:
        self.location_repo = LocationRepository(db)
        self.batch_repo = BatchRepository(db)
        self.ledger_repo = LedgerRepository(db)

    def list_warehouses(self) -> Sequence[Warehouse]:
        return self.location_repo.list_warehouses()

    def list_bins(self) -> Sequence[BinLocation]:
        return self.location_repo.list_bins()

    def list_batches(self, product_id: int | None = None) -> Sequence[Batch]:
        return self.batch_repo.list(product_id=product_id)

    def list_ledger(self, limit: int = 100) -> Sequence[StockLedger]:
        return self.ledger_repo.list(limit=limit)
