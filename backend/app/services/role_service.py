from __future__ import annotations

from typing import Sequence

from sqlalchemy.orm import Session

from app.db.models.user import Role
from app.repositories.role_repo import RoleRepository
from app.schemas.user import RoleCreate


class RoleService:
    def __init__(self, db: Session) -> None:
        self.repo = RoleRepository(db)

    def list_roles(self) -> Sequence[Role]:
        return self.repo.list()

    def create_role(self, payload: RoleCreate) -> Role:
        role = Role(**payload.model_dump())
        return self.repo.create(role)
