from fastapi import APIRouter, Depends

from config.mysql_connection import get_mysql_conn
from repositories.payroll_repository import PayrollRepository
from schemas.auth import CurrentUser
from security.dependencies import get_current_user, require_roles, require_self_or_roles


router = APIRouter(prefix="/payroll", tags=["Payroll"])


@router.get("/", dependencies=[Depends(require_roles("Payroll Manager"))])
def get_payroll():
    conn = get_mysql_conn()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT EmployeeID, BaseSalary, Bonus, Deductions, NetSalary, SalaryMonth FROM salaries")
        rows = cursor.fetchall()
        return [
            {"EmployeeID": r[0], "BaseSalary": r[1], "Bonus": r[2], "Deductions": r[3], "NetSalary": r[4], "SalaryMonth": r[5]}
            for r in rows
        ]
    finally:
        conn.close()


@router.get("/{id}/history")
def get_salary_history(id: int, user: CurrentUser = Depends(get_current_user)):
    require_self_or_roles(id, user, ("Payroll Manager",))
    conn = get_mysql_conn()
    try:
        return PayrollRepository().salary_history(conn, id)
    finally:
        conn.close()
