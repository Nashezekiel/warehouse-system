from __future__ import annotations

from sqlalchemy.orm import Session

from app.repositories.audit_log_repo import AuditLogRepository
from app.schemas.audit import AuditLogFilters


class AuditLogService:
    def __init__(self, db: Session) -> None:
        self.repo = AuditLogRepository(db)

    def list_logs(
        self,
        *,
        status: str | None = None,
        module: str | None = None,
        search: str | None = None,
        date_from=None,
        date_to=None,
        limit: int = 200,
    ):
        filters = AuditLogFilters(
            status=status,
            module=module,
            search=search,
            date_from=date_from,
            date_to=date_to,
            limit=limit,
        )
        return self.repo.list(filters)
