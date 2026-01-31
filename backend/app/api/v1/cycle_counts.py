from fastapi import APIRouter, Depends, status

from app.api import deps
from app.schemas.cycle_count import CycleCountSessionCreate, CycleCountSessionRead
from app.services.cycle_count_service import CycleCountService

router = APIRouter()


def get_cycle_count_service(db=Depends(deps.get_db)) -> CycleCountService:
    return CycleCountService(db)


@router.get("/", response_model=list[CycleCountSessionRead])
def list_cycle_count_sessions(
    _: deps.ActiveUser,
    limit: int = 50,
    service: CycleCountService = Depends(get_cycle_count_service),
):
    return service.list_sessions(limit=limit)


@router.post("/", response_model=CycleCountSessionRead, status_code=status.HTTP_201_CREATED)
def create_cycle_count_session(
    payload: CycleCountSessionCreate,
    user: deps.ActiveUser,
    service: CycleCountService = Depends(get_cycle_count_service),
):
    session = service.create_session(payload)
    session.created_by = user.id
    return session
