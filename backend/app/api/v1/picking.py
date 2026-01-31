from fastapi import APIRouter, Depends, status

from app.api import deps
from app.schemas.picking import PickOrderCreate, PickOrderRead
from app.services.picking_service import PickingService

router = APIRouter()


def get_picking_service(db=Depends(deps.get_db)) -> PickingService:
    return PickingService(db)


@router.get("/", response_model=list[PickOrderRead])
def list_pick_orders(
    _: deps.ActiveUser,
    limit: int = 50,
    service: PickingService = Depends(get_picking_service),
):
    return service.list_orders(limit=limit)


@router.post("/", response_model=PickOrderRead, status_code=status.HTTP_201_CREATED)
def create_pick_order(
    payload: PickOrderCreate,
    user: deps.ActiveUser,
    service: PickingService = Depends(get_picking_service),
):
    order = service.create_order(payload)
    order.created_by = user.id
    return order
