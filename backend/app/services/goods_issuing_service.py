from __future__ import annotations

from sqlalchemy.orm import Session
from app.db.models.product import Product

class GoodsIssuingService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def issue_goods(self, product_id: int, quantity: int) -> None:
        # Logic to issue goods and update stock levels
        product = self.db.query(Product).get(product_id)
        if product and product.stock >= quantity:
            product.stock -= quantity  # Assuming 'stock' is a field in Product
            self.db.commit()
