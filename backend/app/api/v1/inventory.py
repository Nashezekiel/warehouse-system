from fastapi import APIRouter, Depends

from app.api import deps
from app.schemas.batch import BatchRead
from app.schemas.ledger import StockLedgerRead
from app.schemas.location import BinLocationRead, WarehouseRead
from app.services.inventory_service import InventoryService

router = APIRouter()


def get_inventory_service(db=Depends(deps.get_db)) -> InventoryService:
    return InventoryService(db)


@router.get("/warehouses", response_model=list[WarehouseRead])
def list_warehouses(
    _: deps.ActiveUser,
    service: InventoryService = Depends(get_inventory_service),
):
    return service.list_warehouses()


@router.get("/bins", response_model=list[BinLocationRead])
def list_bins(
    _: deps.ActiveUser,
    service: InventoryService = Depends(get_inventory_service),
):
    return service.list_bins()


@router.get("/batches", response_model=list[BatchRead])
def list_batches(
    _: deps.ActiveUser,
    product_id: int | None = None,
    service: InventoryService = Depends(get_inventory_service),
):
    return service.list_batches(product_id=product_id)


@router.get("/ledger", response_model=list[StockLedgerRead])
def list_inventory_ledger(
    _: deps.ActiveUser,
    limit: int = 100,
    service: InventoryService = Depends(get_inventory_service),
):
    return service.list_ledger(limit=limit)
