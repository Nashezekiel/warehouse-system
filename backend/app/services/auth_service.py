from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import CredentialsException, create_access_token, get_password_hash, verify_password
from app.repositories.user_repo import UserRepository
from app.schemas.auth import LoginRequest, TokenPair
from app.schemas.user import UserCreate


class AuthService:
    def __init__(self, db: Session) -> None:
        self.user_repo = UserRepository(db)

    def login(self, payload: LoginRequest) -> TokenPair:
        user = self.user_repo.get_by_username_or_email(payload.username)
        if not user or not verify_password(payload.password, user.hashed_password):
            raise CredentialsException()

        token = create_access_token(str(user.id))
        return TokenPair(access_token=token)

    def register(self, payload: UserCreate):
        if self.user_repo.get_by_username(payload.username):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username already registered",
            )
        data = payload.model_dump(exclude={"password"})
        data["hashed_password"] = get_password_hash(payload.password)
        user = self.user_repo.create(data)
        return user
