from __future__ import annotations

from typing import Sequence

from sqlalchemy.orm import Session

from app.core.security import get_password_hash
from app.db.models.user import User
from app.repositories.user_repo import UserRepository
from app.schemas.user import UserCreate


class UserService:
    def __init__(self, db: Session) -> None:
        self.repo = UserRepository(db)

    def list_users(self, *, is_active: bool | None = None) -> Sequence[User]:
        return self.repo.list(is_active=is_active)

    def create_user(self, payload: UserCreate) -> User:
        if self.repo.get_by_username(payload.username):
            raise ValueError("Username already exists")

        data = payload.model_dump(exclude={"password"})
        data["hashed_password"] = get_password_hash(payload.password)
        return self.repo.create(data)
