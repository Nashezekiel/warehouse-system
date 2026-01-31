from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, EmailStr

from app.schemas.common import ORMBase


class RoleBase(BaseModel):
    name: str
    description: Optional[str] = None
    is_default: bool = False


class RoleCreate(RoleBase):
    pass


class RoleRead(RoleBase, ORMBase):
    pass


class UserBase(BaseModel):
    username: str
    email: EmailStr
    full_name: Optional[str] = None
    is_active: bool = True
    role_id: Optional[int] = None


class UserCreate(UserBase):
    password: str


class UserRead(UserBase, ORMBase):
    role: Optional[RoleRead] = None
