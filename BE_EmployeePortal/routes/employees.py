from fastapi import APIRouter, Response, status

from schemas.employees import EmployeeResponse, EmployeeUpdate
from services.employee_service import EmployeeService


router = APIRouter(prefix="/employees", tags=["Employees"])


@router.get("/")
def get_employees():
    return EmployeeService().list_employees()


@router.get("/{id}", response_model=EmployeeResponse)
def get_employee(id: int):
    return EmployeeService().get_employee(id)


@router.post("/", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
def add_employee(employee: dict):
    return EmployeeService().create_employee_from_frontend(employee)


@router.put("/{id}", response_model=EmployeeResponse)
def update_employee(id: int, employee: EmployeeUpdate):
    return EmployeeService().update_employee(id, employee)


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_employee(id: int):
    EmployeeService().delete_employee(id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
