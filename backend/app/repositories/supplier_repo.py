from __future__ import annotations

from sqlalchemy.orm import Session

from app.db.models.supplier import Supplier


class SupplierRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def delete(self, supplier_id: int) -> None:
        supplier = self.get(supplier_id)
        self.db.delete(supplier)
        self.db.commit()
        return self.db.query(Supplier).filter(Supplier.is_active.is_(True)).all()

    def update(self, supplier_id: int, supplier_data: Supplier) -> Supplier:
        supplier = self.get(supplier_id)
        for key, value in supplier_data.items():
            setattr(supplier, key, value)
        self.db.commit()
        self.db.refresh(supplier)
        return supplier
        self.db.add(supplier)
        self.db.commit()
        self.db.refresh(supplier)
        return supplier
