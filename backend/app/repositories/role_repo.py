from __future__ import annotations

from sqlalchemy.orm import Session

from app.db.models.user import Role


class RoleRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self) -> list[Role]:
        return self.db.query(Role).order_by(Role.name.asc()).all()

    def create(self, role: Role) -> Role:
        self.db.add(role)
        self.db.commit()
        self.db.refresh(role)
        return role
