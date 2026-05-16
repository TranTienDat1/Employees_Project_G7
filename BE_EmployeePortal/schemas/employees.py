from datetime import date
from typing import Optional

from pydantic import BaseModel, Field


class EmployeeBase(BaseModel):
    FullName: str = Field(..., min_length=1, max_length=255)
    DepartmentID: int
    PositionID: int
    Status: str = Field(..., min_length=1, max_length=50)
    DividendAmount: float = 0


class EmployeeCreate(EmployeeBase):
    EmployeeID: int
    DateOfBirth: date
    Gender: str = Field(..., min_length=1, max_length=20)
    PhoneNumber: str = Field(..., min_length=1, max_length=30)
    Email: str = Field(..., pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    HireDate: date


class EmployeeUpdate(BaseModel):
    FullName: Optional[str] = Field(default=None, min_length=1, max_length=255)
    DateOfBirth: Optional[date] = None
    Gender: Optional[str] = Field(default=None, min_length=1, max_length=20)
    PhoneNumber: Optional[str] = Field(default=None, min_length=1, max_length=30)
    Email: Optional[str] = Field(default=None, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    HireDate: Optional[date] = None
    DepartmentID: Optional[int] = None
    PositionID: Optional[int] = None
    Status: Optional[str] = Field(default=None, min_length=1, max_length=50)
    DividendAmount: Optional[float] = None


class EmployeeResponse(EmployeeCreate):
    pass


class EmployeePayrollMirror(BaseModel):
    EmployeeID: int
    FullName: str
    DepartmentID: int
    PositionID: int
    Status: str
