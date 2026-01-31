from __future__ import annotations

from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.db.models.audit_log import AuditLog
from app.schemas.audit import AuditLogFilters


class AuditLogRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self, filters: AuditLogFilters) -> list[AuditLog]:
        query = self.db.query(AuditLog).order_by(AuditLog.occurred_at.desc())

        if filters.status:
            query = query.filter(AuditLog.status == filters.status)
        if filters.module:
            query = query.filter(AuditLog.module == filters.module)
        if filters.search:
            like_term = f"%{filters.search.lower()}%"
            query = query.filter(
                or_(
                    AuditLog.username.ilike(like_term),
                    AuditLog.entity_id.ilike(like_term),
                    AuditLog.details.ilike(like_term),
                )
            )
        if filters.date_from:
            query = query.filter(AuditLog.occurred_at >= filters.date_from)
        if filters.date_to:
            query = query.filter(AuditLog.occurred_at <= filters.date_to)

        return query.limit(filters.limit).all()

    def create(self, payload: dict) -> AuditLog:
        log = AuditLog(**payload)
        self.db.add(log)
        self.db.commit()
        self.db.refresh(log)
        return log
