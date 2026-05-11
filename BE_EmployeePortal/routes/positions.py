from fastapi import APIRouter

from config.sqlserver_connection import get_sqlserver_conn
from repositories.hr_repository import HrRepository


router = APIRouter(prefix="/positions", tags=["Positions"])


@router.get("/")
def get_positions():
    conn = get_sqlserver_conn()
    try:
        return HrRepository().list_positions(conn)
    finally:
        conn.close()
