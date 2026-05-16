from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from typing import Optional

from config.mysql_connection import get_mysql_conn
from config.sqlserver_connection import get_sqlserver_conn
from repositories.payroll_repository import PayrollRepository
from repositories.hr_repository import HrRepository
from security.dependencies import get_current_user, require_roles, require_self_or_roles
from schemas.auth import CurrentUser

router = APIRouter(prefix="/attendance", tags=["Attendance"])

class AttendanceRequest(BaseModel):
    EmployeeID: int
    AttendanceMonth: str
    WorkDays: Optional[int] = 0
    LeaveDays: Optional[int] = 0
    AbsentDays: Optional[int] = 0

@router.get("/", dependencies=[Depends(get_current_user)])
def get_attendance(month: Optional[str] = None, employee_id: Optional[int] = None, current_user: CurrentUser = Depends(get_current_user)):
    conn = get_mysql_conn()
    hr_conn = get_sqlserver_conn()
    try:
        # RBAC: Employee can only view their own attendance
        if current_user.RoleName == "Employee":
            employee_id = current_user.EmployeeID

        rows = PayrollRepository().list_attendance(conn)
        employees = HrRepository().list_employees(hr_conn)
        emp_dict = {emp["EmployeeID"]: emp["FullName"] for emp in employees}

        result = []
        for row in rows:
            if month and row["AttendanceMonth"] != month:
                continue
            if employee_id and row["EmployeeID"] != employee_id:
                continue
            
            row["FullName"] = emp_dict.get(row["EmployeeID"], "Unknown")
            result.append(row)
            
        return result
    finally:
        conn.close()
        hr_conn.close()

@router.get("/{id}")
def get_employee_attendance(id: int, current_user: CurrentUser = Depends(get_current_user)):
    require_self_or_roles(id, current_user, ["HR Manager", "Payroll Manager"])
    conn = get_mysql_conn()
    hr_conn = get_sqlserver_conn()
    try:
        rows = PayrollRepository().list_attendance(conn)
        employees = HrRepository().list_employees(hr_conn)
        emp_dict = {emp["EmployeeID"]: emp["FullName"] for emp in employees}

        result = []
        for row in rows:
            if row["EmployeeID"] == id:
                row["FullName"] = emp_dict.get(id, "Unknown")
                result.append(row)
        return result
    finally:
        conn.close()
        hr_conn.close()

@router.post("/", status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_roles("HR Manager", "Payroll Manager"))])
def upsert_attendance(payload: AttendanceRequest):
    conn = get_mysql_conn()
    try:
        row = PayrollRepository().upsert_attendance(conn, payload.model_dump())
        conn.commit()
        return row
    except Exception as exc:
        conn.rollback()
        import traceback
        error_details = traceback.format_exc()
        print(error_details)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(error_details))
    finally:
        conn.close()

