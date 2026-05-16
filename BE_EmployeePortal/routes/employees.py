from fastapi import APIRouter, Depends, Response, status

from schemas.employees import EmployeeResponse, EmployeeUpdate
from security.dependencies import get_current_user, require_roles
from services.employee_service import EmployeeService


router = APIRouter(prefix="/employees", tags=["Employees"])


@router.get("/", dependencies=[Depends(get_current_user)])
def get_employees():
    return EmployeeService().list_employees()


@router.get("/{id}", response_model=EmployeeResponse, dependencies=[Depends(get_current_user)])
def get_employee(id: int):
    return EmployeeService().get_employee(id)


@router.post(
    "/",
    response_model=EmployeeResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_roles("HR Manager"))],
)
def add_employee(employee: dict):
    return EmployeeService().create_employee_from_frontend(employee)


@router.put("/{id}", response_model=EmployeeResponse, dependencies=[Depends(require_roles("HR Manager"))])
def update_employee(id: int, employee: EmployeeUpdate):
    return EmployeeService().update_employee(id, employee)


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_roles("HR Manager"))])
def delete_employee(id: int):
    EmployeeService().delete_employee(id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
