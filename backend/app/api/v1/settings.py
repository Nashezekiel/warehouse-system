from fastapi import APIRouter, Depends, HTTPException, status

from app.api import deps
from app.schemas.settings import (
    SettingsResponse,
    SettingsUpdateRequest,
    StockRuleCreate,
    StockRuleUpdate,
    UnitOfMeasureCreate,
    UnitOfMeasureUpdate,
)
from app.services.settings_service import SettingsService

router = APIRouter()


def get_settings_service(db=Depends(deps.get_db)) -> SettingsService:
    return SettingsService(db)


@router.get("/", response_model=SettingsResponse)
def get_settings(
    _: deps.ActiveUser,
    service: SettingsService = Depends(get_settings_service),
):
    return service.get_settings()


@router.put("/", response_model=SettingsResponse, status_code=status.HTTP_200_OK)
def update_settings(
    payload: SettingsUpdateRequest,
    _: deps.ActiveUser,
    service: SettingsService = Depends(get_settings_service),
):
    try:
        return service.update_settings(payload.updates)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


@router.post("/stock-rules", response_model=SettingsResponse, status_code=status.HTTP_201_CREATED)
def create_stock_rule(
    payload: StockRuleCreate,
    _: deps.ActiveUser,
    service: SettingsService = Depends(get_settings_service),
):
    try:
        return service.create_stock_rule(payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


@router.put("/stock-rules/{rule_id}", response_model=SettingsResponse)
def update_stock_rule(
    rule_id: int,
    payload: StockRuleUpdate,
    _: deps.ActiveUser,
    service: SettingsService = Depends(get_settings_service),
):
    try:
        return service.update_stock_rule(rule_id, payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


@router.delete("/stock-rules/{rule_id}", response_model=SettingsResponse)
def delete_stock_rule(
    rule_id: int,
    _: deps.ActiveUser,
    service: SettingsService = Depends(get_settings_service),
):
    try:
        return service.delete_stock_rule(rule_id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


@router.post("/uoms", response_model=SettingsResponse, status_code=status.HTTP_201_CREATED)
def create_uom(
    payload: UnitOfMeasureCreate,
    _: deps.ActiveUser,
    service: SettingsService = Depends(get_settings_service),
):
    try:
        return service.create_uom(payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


@router.put("/uoms/{uom_id}", response_model=SettingsResponse)
def update_uom(
    uom_id: int,
    payload: UnitOfMeasureUpdate,
    _: deps.ActiveUser,
    service: SettingsService = Depends(get_settings_service),
):
    try:
        return service.update_uom(uom_id, payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


@router.delete("/uoms/{uom_id}", response_model=SettingsResponse)
def delete_uom(
    uom_id: int,
    _: deps.ActiveUser,
    service: SettingsService = Depends(get_settings_service),
):
    try:
        return service.delete_uom(uom_id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
