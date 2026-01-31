from datetime import datetime

from fastapi import APIRouter, Depends, Query

from app.api import deps
from app.schemas.audit import AuditLogRead, AuditStatus
from app.services.audit_log_service import AuditLogService

router = APIRouter()


def get_audit_log_service(db=Depends(deps.get_db)) -> AuditLogService:
    return AuditLogService(db)


@router.get("/", response_model=list[AuditLogRead])
def list_audit_logs(
    *,
    service: AuditLogService = Depends(get_audit_log_service),
    _: deps.ActiveUser,
    status: AuditStatus | None = Query(default=None),
    module: str | None = Query(default=None),
    search: str | None = Query(default=None),
    date_from: datetime | None = Query(default=None),
    date_to: datetime | None = Query(default=None),
    limit: int = Query(default=200, ge=1, le=1000),
):
    return service.list_logs(
        status=status,
        module=module,
        search=search,
        date_from=date_from,
        date_to=date_to,
        limit=limit,
    )
