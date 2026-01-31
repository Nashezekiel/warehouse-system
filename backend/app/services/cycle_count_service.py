from __future__ import annotations

from typing import Sequence

from sqlalchemy.orm import Session

from app.db.models.cycle_count import CycleCountLine, CycleCountSession
from app.db.models.stock_ledger import StockLedger
from app.repositories.cycle_count_repo import CycleCountRepository
from app.repositories.ledger_repo import LedgerRepository
from app.repositories.location_repo import LocationRepository
from app.repositories.product_repo import ProductRepository
from app.schemas.cycle_count import CycleCountSessionCreate
from app.services.exceptions import DomainValidationError


class CycleCountService:
    def __init__(self, db: Session) -> None:
        self.repo = CycleCountRepository(db)
        self.ledger_repo = LedgerRepository(db)
        self.location_repo = LocationRepository(db)
        self.product_repo = ProductRepository(db)

    def list_sessions(self, limit: int = 50) -> Sequence[CycleCountSession]:
        return self.repo.list(limit=limit)

    def create_session(self, payload: CycleCountSessionCreate, *, user_id: int | None = None) -> CycleCountSession:
        session_data = payload.model_dump(exclude={"lines"})
        if user_id is not None:
            session_data["created_by"] = user_id

        session = CycleCountSession(**session_data)

        product_uom_map: dict[int, str] = {}
        prepared_lines: list[CycleCountLine] = []

        for line_payload in payload.lines:
            if line_payload.counted_qty < 0:
                raise DomainValidationError("Counted quantity cannot be negative.")

            bin_location = self.location_repo.get_bin(line_payload.bin_id)
            if not bin_location:
                raise DomainValidationError(f"Bin {line_payload.bin_id} not found.")

            product = self.product_repo.get(line_payload.product_id)
            if not product:
                raise DomainValidationError(f"Product {line_payload.product_id} not found.")

            product_uom_map[line_payload.product_id] = product.uom

            variance = float(line_payload.counted_qty) - float(line_payload.system_qty)
            line_dict = line_payload.model_dump()
            line_dict["variance"] = variance
            prepared_lines.append(CycleCountLine(**line_dict))

        session.lines = prepared_lines
        created_session = self.repo.create(session)

        ledger_entries: list[StockLedger] = []
        for line in created_session.lines:
            if not line.variance:
                continue
            ledger_entries.append(
                StockLedger(
                    product_id=line.product_id,
                    batch_id=None,
                    location_id=line.bin_id,
                    quantity=line.variance,
                    uom=product_uom_map.get(line.product_id, "pcs"),
                    txn_type="adjustment",
                    reference_id=str(created_session.id),
                    reference_type="cycle_count_session",
                    user_id=user_id,
                )
            )

        self.ledger_repo.create_many(ledger_entries)
        return created_session
