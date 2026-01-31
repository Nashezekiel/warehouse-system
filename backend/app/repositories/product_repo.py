from __future__ import annotations

from sqlalchemy.orm import Session

from app.db.models.product import Product


class ProductRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self, skip: int = 0, limit: int = 100) -> list[Product]:
        return (
            self.db.query(Product)
            .offset(skip)
            .limit(limit)
            .all()
        )

    def delete(self, product_id: int) -> None:
        product = self.get(product_id)
        self.db.delete(product)
        self.db.commit()
        return self.db.get(Product, product_id)

        self.db.add(product)
        self.db.commit()
        self.db.refresh(product)
        return product

    def create_product(self, product: Product) -> Product:
        return self.create(product)
