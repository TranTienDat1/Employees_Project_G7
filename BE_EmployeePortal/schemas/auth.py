from typing import Optional

from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1)
    password: str = Field(..., min_length=1)


class BootstrapAdminRequest(LoginRequest):
    pass


class RegisterRequest(BaseModel):
    username: str = Field(
        ..., 
        min_length=5, 
        max_length=20, 
        pattern="^[a-zA-Z0-9]+$",
        description="Username must be 5-20 characters, no spaces or special characters."
    )
    password: str = Field(
        ..., 
        min_length=5, 
        max_length=20, 
        pattern="^\\S+$",
        description="Password must be 5-20 characters and cannot contain spaces."
    )


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    UserID: int
    Username: str
    Role: str
    RoleName: str
    EmployeeID: Optional[int] = None


class CurrentUser(BaseModel):
    UserID: int
    Username: str
    RoleName: str
    EmployeeID: Optional[int] = None


class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str = Field(
        ..., 
        min_length=5, 
        max_length=20, 
        pattern="^\\S+$",
        description="Password must be 5-20 characters and cannot contain spaces."
    )
