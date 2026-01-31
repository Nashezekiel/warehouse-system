from datetime import datetime
from typing import Literal

from pydantic import BaseModel

from app.schemas.common import ORMBase


AuditStatus = Literal["success", "failure", "warning"]


class AuditLogRead(ORMBase):
    user_id: int | None
    username: str | None
    action: str
    module: str
    entity: str | None
    entity_id: str | None
    status: AuditStatus
    details: str | None
    ip_address: str | None
    occurred_at: datetime


class AuditLogFilters(BaseModel):
    status: AuditStatus | None = None
    module: str | None = None
    search: str | None = None
    date_from: datetime | None = None
    date_to: datetime | None = None
    limit: int = 200
