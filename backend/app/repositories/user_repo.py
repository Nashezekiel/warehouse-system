from __future__ import annotations

from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.db.models.user import Role, User


class UserRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self, *, is_active: bool | None = None) -> list[User]:
        query = self.db.query(User).join(Role, isouter=True)
        if is_active is not None:
            query = query.filter(User.is_active == is_active)
        return query.all()

    def get(self, user_id: int) -> User | None:
        return self.db.get(User, user_id)

    def get_by_username(self, username: str) -> User | None:
        return self.db.query(User).filter(User.username == username).first()

    def get_by_username_or_email(self, identifier: str) -> User | None:
        return self.db.query(User).filter(
            or_(User.username == identifier, User.email == identifier)
        ).first()

    def create(self, obj_in: dict) -> User:
        user = User(**obj_in)
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user
