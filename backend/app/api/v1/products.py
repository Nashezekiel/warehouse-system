from fastapi import APIRouter, Depends, status

from app.api import deps
from app.schemas.product import ProductCreate, ProductRead
from app.services.product_service import ProductService

router = APIRouter()


def get_product_service(db=Depends(deps.get_db)) -> ProductService:
    return ProductService(db)


@router.get("/", response_model=list[ProductRead])
def list_products(
    service: ProductService = Depends(get_product_service),
    _: deps.User = Depends(deps.get_current_active_user),
):
    return service.list_products()


@router.post("/", response_model=ProductRead, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductCreate,
    service: ProductService = Depends(get_product_service),
    _: deps.User = Depends(deps.get_current_active_user),
):
    return service.create_product(payload)
