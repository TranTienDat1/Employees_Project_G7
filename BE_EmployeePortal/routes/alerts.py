from fastapi import APIRouter, Depends, Query

from security.dependencies import require_roles
from services.report_service import ReportService


router = APIRouter(prefix="/alerts", tags=["Alerts"])


@router.get("/", dependencies=[Depends(require_roles("HR Manager", "Payroll Manager"))])
def get_alerts(
    leave_threshold: int = Query(default=10, ge=0),
    salary_change_threshold: float = Query(default=30, ge=0),
):
    return ReportService().alerts(leave_threshold, salary_change_threshold)
