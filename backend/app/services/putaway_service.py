from __future__ import annotations

from typing import Sequence

from sqlalchemy.orm import Session

from app.db.models.putaway import PutawayAssignment, PutawayTask
from app.db.models.stock_ledger import StockLedger
from app.repositories.batch_repo import BatchRepository
from app.repositories.ledger_repo import LedgerRepository
from app.repositories.location_repo import LocationRepository
from app.repositories.putaway_repo import PutawayRepository
from app.schemas.putaway import PutawayTaskCreate
from app.services.exceptions import DomainValidationError


class PutawayService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.repo = PutawayRepository(db)
        self.location_repo = LocationRepository(db)
        self.batch_repo = BatchRepository(db)
        self.ledger_repo = LedgerRepository(db)

    def list_tasks(self, limit: int = 50) -> Sequence[PutawayTask]:
        return self.repo.list(limit=limit)

    def create_task(self, payload: PutawayTaskCreate, *, user_id: int | None = None) -> PutawayTask:
        task_data = payload.model_dump(exclude={"assignments"})
        task = PutawayTask(**task_data)

        ledger_entries: list[StockLedger] = []
        prepared_assignments: list[PutawayAssignment] = []

        for assignment_payload in payload.assignments:
            assignment_dict = assignment_payload.model_dump()
            batch = self.batch_repo.get(assignment_payload.batch_id)
            if not batch:
                raise DomainValidationError(f"Batch {assignment_payload.batch_id} not found.")

            target_bin = self.location_repo.get_bin(assignment_payload.target_bin_id)
            if not target_bin:
                raise DomainValidationError(f"Target bin {assignment_payload.target_bin_id} not found.")

            self._apply_capacity_change(target_bin, assignment_payload.quantity, "Target bin capacity exceeded.")

            if assignment_payload.source_bin_id:
                source_bin = self.location_repo.get_bin(assignment_payload.source_bin_id)
                if not source_bin:
                    raise DomainValidationError(f"Source bin {assignment_payload.source_bin_id} not found.")
                self._apply_capacity_change(
                    source_bin, -assignment_payload.quantity, "Source bin would become negative after putaway."
                )

            batch.location_id = assignment_payload.target_bin_id

            prepared_assignments.append(PutawayAssignment(**assignment_dict))

            ledger_entries.append(
                StockLedger(
                    product_id=batch.product_id,
                    batch_id=batch.id,
                    location_id=assignment_payload.target_bin_id,
                    quantity=assignment_payload.quantity,
                    uom=assignment_payload.uom,
                    txn_type="putaway",
                    user_id=user_id,
                )
            )

        task.assignments = prepared_assignments
        created_task = self.repo.create(task)

        for entry in ledger_entries:
            entry.reference_id = str(created_task.id)
            entry.reference_type = "putaway_task"

        self.ledger_repo.create_many(ledger_entries)
        return created_task

    def _apply_capacity_change(self, bin_location, delta: float, error_message: str) -> None:
        new_capacity = float(bin_location.occupied_capacity or 0) + float(delta)
        if new_capacity < 0 or new_capacity > float(bin_location.capacity):
            raise DomainValidationError(error_message)
        bin_location.occupied_capacity = new_capacity
