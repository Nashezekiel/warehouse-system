from fastapi import APIRouter, Depends, status

from app.api import deps
from app.schemas.putaway import PutawayTaskCreate, PutawayTaskRead
from app.services.putaway_service import PutawayService

router = APIRouter()


def get_putaway_service(db=Depends(deps.get_db)) -> PutawayService:
    return PutawayService(db)


@router.get("/", response_model=list[PutawayTaskRead])
def list_putaway_tasks(
    _: deps.ActiveUser,
    limit: int = 50,
    service: PutawayService = Depends(get_putaway_service),
):
    return service.list_tasks(limit=limit)


@router.post("/", response_model=PutawayTaskRead, status_code=status.HTTP_201_CREATED)
def create_putaway_task(
    payload: PutawayTaskCreate,
    _: deps.ActiveUser,
    service: PutawayService = Depends(get_putaway_service),
):
    return service.create_task(payload)
