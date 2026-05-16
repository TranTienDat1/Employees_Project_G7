from fastapi import APIRouter, Depends

from config.mysql_connection import get_mysql_conn
from security.dependencies import require_roles
from services.report_service import ReportService


router = APIRouter(prefix="/reports", tags=["Reports"])


@router.get("/hr", dependencies=[Depends(require_roles("HR Manager"))])
def hr_report():
    return ReportService().hr_report()


@router.get("/payroll", dependencies=[Depends(require_roles("Payroll Manager"))])
def payroll_report():
    return ReportService().payroll_report()


@router.get("/attendance", dependencies=[Depends(require_roles("Payroll Manager", "HR Manager"))])
def attendance_report():
    conn = get_mysql_conn()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT SUM(LeaveDays), SUM(AbsentDays) FROM attendance")
        result = cursor.fetchone()
        return {"TotalLeaveDays": result[0], "TotalAbsentDays": result[1]}
    finally:
        conn.close()
