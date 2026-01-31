from __future__ import annotations

from typing import Sequence

from sqlalchemy.orm import Session

from app.db.models.supplier import Supplier
from app.repositories.supplier_repo import SupplierRepository
from app.schemas.supplier import SupplierCreate


class SupplierService:
    def __init__(self, db: Session) -> None:
        self.repo = SupplierRepository(db)

    def delete_supplier(self, supplier_id: int) -> None:
        self.repo.delete(supplier_id)
        return self.repo.list()

    def update_supplier(self, supplier_id: int, payload: SupplierCreate) -> Supplier:
        supplier_data = payload.model_dump()
        return self.repo.update(supplier_id, supplier_data)
        supplier = Supplier(**payload.model_dump())
        return self.repo.create(supplier)
