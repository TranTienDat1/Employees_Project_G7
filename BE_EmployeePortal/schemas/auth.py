from typing import Optional

from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1)
    password: str = Field(..., min_length=1)


class BootstrapAdminRequest(LoginRequest):
    pass


class RegisterRequest(LoginRequest):
    role: str = Field(default="employee", pattern=r"^(admin|manager|employee)$")
    EmployeeID: Optional[int] = None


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
