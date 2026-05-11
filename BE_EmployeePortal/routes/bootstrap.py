from fastapi import APIRouter

from config.mysql_connection import get_mysql_conn
from config.sqlserver_connection import get_sqlserver_conn
from repositories.hr_repository import HrRepository
from repositories.payroll_repository import PayrollRepository


router = APIRouter(prefix="/bootstrap", tags=["Bootstrap"])


@router.get("/")
def bootstrap_data():
    sql_conn = get_sqlserver_conn()
    mysql_conn = get_mysql_conn()
    hr_repo = HrRepository()
    payroll_repo = PayrollRepository()
    try:
        return {
            "departments": hr_repo.list_departments(sql_conn),
            "positions": hr_repo.list_positions(sql_conn),
            "employees": hr_repo.list_employees(sql_conn),
            "attendance": payroll_repo.list_attendance(mysql_conn),
            "salaries": payroll_repo.list_salaries(mysql_conn),
        }
    finally:
        sql_conn.close()
        mysql_conn.close()
