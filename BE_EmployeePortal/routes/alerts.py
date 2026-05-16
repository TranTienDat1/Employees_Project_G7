from fastapi import APIRouter, Depends, Query
from security.dependencies import get_current_user
from services.report_service import ReportService
from schemas.auth import CurrentUser


router = APIRouter(prefix="/alerts", tags=["Alerts"])


@router.get("/")
def get_alerts(
    month: str = Query(None),
    current_user: CurrentUser = Depends(get_current_user)
):
    return ReportService().alerts(current_user.model_dump(), month)
