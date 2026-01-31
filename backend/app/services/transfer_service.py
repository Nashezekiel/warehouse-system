from __future__ import annotations

from typing import Sequence

from sqlalchemy.orm import Session

from app.db.models.transfer import Transfer, TransferLine
from app.repositories.transfer_repo import TransferRepository
from app.schemas.transfer import TransferCreate


class TransferService:
    def __init__(self, db: Session) -> None:
        self.repo = TransferRepository(db)

    def list_transfers(self, limit: int = 50) -> Sequence[Transfer]:
        return self.repo.list(limit=limit)

    def create_transfer(self, payload: TransferCreate) -> Transfer:
        transfer_data = payload.model_dump(exclude={"lines"})
        transfer = Transfer(**transfer_data)
        transfer.lines = [TransferLine(**line.model_dump()) for line in payload.lines]
        return self.repo.create(transfer)
