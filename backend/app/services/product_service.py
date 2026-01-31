from __future__ import annotations

from typing import Sequence

from sqlalchemy.orm import Session

from app.db.models.product import PackagingUnit, Product
from app.repositories.product_repo import ProductRepository
from app.schemas.product import ProductCreate


class ProductService:
    def __init__(self, db: Session) -> None:
        self.repo = ProductRepository(db)

    def list_products(self, skip: int = 0, limit: int = 50) -> Sequence[Product]:
        return self.repo.list(skip=skip, limit=limit)

    def delete_product(self, product_id: int) -> None:
        self.repo.delete(product_id)

    def update_product(self, product_id: int, payload: ProductCreate) -> Product:
        product_data = payload.model_dump(exclude={"packaging_units"})
        product = Product(**product_data)
        product_data = payload.model_dump(exclude={"packaging_units"})
        product = Product(**product_data)
        if payload.packaging_units:
            product.packaging_units = [
                PackagingUnit(**unit.model_dump()) for unit in payload.packaging_units
            ]
        return self.repo.create_product(product)
