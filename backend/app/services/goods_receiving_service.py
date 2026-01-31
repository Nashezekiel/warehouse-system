from __future__ import annotations

from sqlalchemy.orm import Session
from app.db.models.product import Product

class GoodsReceivingService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def receive_goods(self, product_id: int, quantity: int, supplier_id: int) -> None:
        # Logic to receive goods and update stock levels
        product = self.db.query(Product).get(product_id)
        if product:
            product.stock += quantity  # Assuming 'stock' is a field in Product
            self.db.commit()
