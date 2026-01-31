from collections.abc import Generator

from typing import Annotated

from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.security import CredentialsException, decode_access_token
from app.db.models.user import User
from app.db.session import SessionLocal
from app.repositories.user_repo import UserRepository

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    subject = decode_access_token(token)
    repo = UserRepository(db)
    user = repo.get(int(subject))
    if not user:
        raise CredentialsException()
    return user


def get_current_active_user(user: User = Depends(get_current_user)) -> User:
    if not user.is_active:
        raise CredentialsException()
    return user


ActiveUser = Annotated[User, Depends(get_current_active_user)]
