from __future__ import annotations

from sqlalchemy.orm import Session

from app.db.models.location import BinLocation, Warehouse


class LocationRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list_warehouses(self) -> list[Warehouse]:
        return self.db.query(Warehouse).all()

    def list_bins(self) -> list[BinLocation]:
        return self.db.query(BinLocation).all()

    def get_bin(self, bin_id: int) -> BinLocation | None:
        return self.db.get(BinLocation, bin_id)
