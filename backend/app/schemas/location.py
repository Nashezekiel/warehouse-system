from __future__ import annotations

from typing import Optional

from pydantic import BaseModel

from app.schemas.common import ORMBase


class WarehouseBase(BaseModel):
    code: str
    name: str
    address: Optional[str] = None
    is_active: bool = True


class WarehouseCreate(WarehouseBase):
    pass


class WarehouseRead(WarehouseBase, ORMBase):
    pass


class ZoneBase(BaseModel):
    warehouse_id: int
    code: str
    description: Optional[str] = None


class ZoneCreate(ZoneBase):
    pass


class ZoneRead(ZoneBase, ORMBase):
    pass


class RackBase(BaseModel):
    zone_id: int
    code: str
    description: Optional[str] = None


class RackCreate(RackBase):
    pass


class RackRead(RackBase, ORMBase):
    pass


class BinLocationBase(BaseModel):
    rack_id: int
    code: str
    capacity: int = 0
    occupied_capacity: int = 0
    status: str = "available"


class BinLocationCreate(BinLocationBase):
    pass


class BinLocationRead(BinLocationBase, ORMBase):
    pass
