from fastapi import APIRouter, Depends, HTTPException, status

from app.api import deps
from app.schemas.user import RoleCreate, RoleRead, UserCreate, UserRead
from app.services.role_service import RoleService
from app.services.user_service import UserService

router = APIRouter()


def get_user_service(db=Depends(deps.get_db)) -> UserService:
    return UserService(db)


def get_role_service(db=Depends(deps.get_db)) -> RoleService:
    return RoleService(db)


@router.get("/", response_model=list[UserRead])
def list_users(
    _: deps.ActiveUser,
    is_active: bool | None = None,
    service: UserService = Depends(get_user_service),
):
    return service.list_users(is_active=is_active)


@router.post("/", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def create_user(
    payload: UserCreate,
    _: deps.ActiveUser,
    service: UserService = Depends(get_user_service),
):
    try:
        return service.create_user(payload)
    except ValueError as exc:  # pragma: no cover - validation bubble-up
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


@router.get("/roles", response_model=list[RoleRead])
def list_roles(
    _: deps.ActiveUser,
    service: RoleService = Depends(get_role_service),
):
    return service.list_roles()


@router.post("/roles", response_model=RoleRead, status_code=status.HTTP_201_CREATED)
def create_role(
    payload: RoleCreate,
    _: deps.ActiveUser,
    service: RoleService = Depends(get_role_service),
):
    return service.create_role(payload)
