from fastapi import APIRouter, HTTPException, status

from config.mysql_connection import get_mysql_conn
from repositories.payroll_repository import PayrollRepository


router = APIRouter(prefix="/attendance", tags=["Attendance"])


@router.get("/")
def get_attendance():
    conn = get_mysql_conn()
    try:
        return PayrollRepository().list_attendance(conn)
    finally:
        conn.close()


@router.get("/{id}")
def get_employee_attendance(id: int):
    conn = get_mysql_conn()
    try:
        rows = PayrollRepository().list_attendance(conn)
        return [row for row in rows if row["EmployeeID"] == id]
    finally:
        conn.close()


@router.post("/", status_code=status.HTTP_201_CREATED)
def upsert_attendance(payload: dict):
    conn = get_mysql_conn()
    try:
        row = PayrollRepository().upsert_attendance(conn, payload)
        conn.commit()
        return row
    except Exception as exc:
        conn.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc))
    finally:
        conn.close()
