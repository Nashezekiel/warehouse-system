from fastapi import APIRouter, Depends, status

from app.api import deps
from app.schemas.supplier import SupplierCreate, SupplierRead
from app.services.supplier_service import SupplierService

router = APIRouter()


def get_supplier_service(db=Depends(deps.get_db)) -> SupplierService:
    return SupplierService(db)


@router.get("/", response_model=list[SupplierRead])
def list_suppliers(
    _: deps.ActiveUser,
    service: SupplierService = Depends(get_supplier_service),
):
    return service.list_suppliers()


@router.post("/", response_model=SupplierRead, status_code=status.HTTP_201_CREATED)
def create_supplier(
    payload: SupplierCreate,
    _: deps.ActiveUser,
    service: SupplierService = Depends(get_supplier_service),
):
    return service.create_supplier(payload)
