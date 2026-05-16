from fastapi import APIRouter, Depends

from config.mysql_connection import get_mysql_conn
from config.sqlserver_connection import get_sqlserver_conn
from repositories.hr_repository import HrRepository
from repositories.payroll_repository import PayrollRepository
from security.dependencies import get_current_user


router = APIRouter(prefix="/bootstrap", tags=["Bootstrap"])


@router.get("/")
def bootstrap_data(current_user=Depends(get_current_user)):
    sql_conn = get_sqlserver_conn()
    mysql_conn = get_mysql_conn()
    hr_repo = HrRepository()
    payroll_repo = PayrollRepository()
    try:
        departments = hr_repo.list_departments(sql_conn)
        positions = hr_repo.list_positions(sql_conn)
        employees = hr_repo.list_employees(sql_conn)
        
        all_attendance = payroll_repo.list_attendance(mysql_conn)
        all_salaries = payroll_repo.list_salaries(mysql_conn)
        
        # RBAC Filtering
        if current_user.RoleName == "Employee":
            attendance = [a for a in all_attendance if a["EmployeeID"] == current_user.EmployeeID]
            salaries = [s for s in all_salaries if s["EmployeeID"] == current_user.EmployeeID]
        else:
            attendance = all_attendance
            salaries = all_salaries

        return {
            "departments": departments,
            "positions": positions,
            "employees": employees,
            "attendance": attendance,
            "salaries": salaries,
        }

    finally:
        sql_conn.close()
        mysql_conn.close()
