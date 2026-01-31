"""Utility script to seed minimal data for local testing.

Usage:
    python -m app.db.seed
"""

from __future__ import annotations

from sqlalchemy import select

# Ensure all model mappers are registered before accessing them in relationships
import app.db.base  # noqa: F401

from app.core.security import get_password_hash
from app.db.models import Base
from app.db.models.location import BinLocation, Rack, Warehouse, Zone
from app.db.models.product import PackagingUnit, Product
from app.db.models.user import Role, User
from app.db.session import SessionLocal, engine

WAREHOUSE_CODE = "WH-001"
DEFAULT_USER = "admin"


def ensure_role(session, name: str, description: str) -> Role:
    role = session.scalars(select(Role).where(Role.name == name)).first()
    if role:
        return role
    role = Role(name=name, description=description, is_default=name == "warehouse_clerk")
    session.add(role)
    session.commit()
    session.refresh(role)
    return role


def ensure_user(session, username: str, role: Role) -> User:
    user = session.scalars(select(User).where(User.username == username)).first()
    if user:
        return user
    user = User(
        username=username,
        email="admin@example.com",
        full_name="System Admin",
        hashed_password=get_password_hash("password"),
        role=role,
    )
    session.add(user)
    session.commit()
    session.refresh(user)
    return user


def ensure_product(session) -> Product:
    sku = "SKU-001"
    product = session.scalars(select(Product).where(Product.sku == sku)).first()
    if product:
        return product
    product = Product(
        sku=sku,
        name="Sample Widget",
        description="Demo product",
        uom="pcs",
        packaging_units=[PackagingUnit(label="Case", quantity=24)],
    )
    session.add(product)
    session.commit()
    session.refresh(product)
    return product


def ensure_warehouse_structure(session) -> BinLocation:
    warehouse = session.scalars(select(Warehouse).where(Warehouse.code == WAREHOUSE_CODE)).first()
    if not warehouse:
        warehouse = Warehouse(code=WAREHOUSE_CODE, name="Main DC")
        session.add(warehouse)
        session.commit()
        session.refresh(warehouse)

    zone = session.scalars(select(Zone).where(Zone.warehouse_id == warehouse.id, Zone.code == "ZONE-A")).first()
    if not zone:
        zone = Zone(warehouse_id=warehouse.id, code="ZONE-A", description="General storage")
        session.add(zone)
        session.commit()
        session.refresh(zone)

    rack = session.scalars(select(Rack).where(Rack.zone_id == zone.id, Rack.code == "R1")).first()
    if not rack:
        rack = Rack(zone_id=zone.id, code="R1", description="Rack 1")
        session.add(rack)
        session.commit()
        session.refresh(rack)

    bin_location = session.scalars(
        select(BinLocation).where(BinLocation.rack_id == rack.id, BinLocation.code == "R1-B1")
    ).first()
    if not bin_location:
        bin_location = BinLocation(rack_id=rack.id, code="R1-B1", capacity=100)
        session.add(bin_location)
        session.commit()
        session.refresh(bin_location)

    return bin_location


def run() -> None:
    # Ensure all tables exist before attempting to insert data
    Base.metadata.create_all(bind=engine)

    session = SessionLocal()
    try:
        admin_role = ensure_role(session, "admin", "Platform administrator")
        ensure_role(session, "warehouse_clerk", "Default warehouse clerk role")
        ensure_user(session, DEFAULT_USER, admin_role)
        ensure_product(session)
        ensure_warehouse_structure(session)
        session.commit()
        print("Seed data created/verified.")
    finally:
        session.close()


if __name__ == "__main__":
    run()
