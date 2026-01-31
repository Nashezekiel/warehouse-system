from __future__ import annotations

from typing import Sequence

from sqlalchemy.orm import Session

from app.db.models.receipt import Receipt, ReceiptLine, QCCheck
from app.repositories.receipt_repo import ReceiptRepository
from app.schemas.receipt import ReceiptCreate


class ReceiptService:
    def __init__(self, db: Session) -> None:
        self.repo = ReceiptRepository(db)

    def list_receipts(self, limit: int = 100) -> Sequence[Receipt]:
        return self.repo.list(limit=limit)

    def create_receipt(self, payload: ReceiptCreate) -> Receipt:
        receipt_data = payload.model_dump(exclude={"lines", "qc_checks"})
        receipt = Receipt(**receipt_data)
        receipt.lines = [ReceiptLine(**line.model_dump()) for line in payload.lines]
        receipt.qc_checks = [QCCheck(**check.model_dump()) for check in payload.qc_checks]
        return self.repo.create(receipt)
