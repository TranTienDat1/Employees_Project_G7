from fastapi import APIRouter, HTTPException, Response, status

from config.mysql_connection import get_mysql_conn
from repositories.payroll_repository import PayrollRepository


router = APIRouter(prefix="/salaries", tags=["Salaries"])


@router.get("/")
def get_salaries():
    conn = get_mysql_conn()
    try:
        return PayrollRepository().list_salaries(conn)
    finally:
        conn.close()


@router.post("/", status_code=status.HTTP_201_CREATED)
def create_salary(payload: dict):
    conn = get_mysql_conn()
    try:
        row = PayrollRepository().create_salary(conn, payload)
        conn.commit()
        return row
    except Exception as exc:
        conn.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc))
    finally:
        conn.close()


@router.put("/{salary_id}")
def update_salary(salary_id: int, payload: dict):
    conn = get_mysql_conn()
    try:
        row = PayrollRepository().update_salary(conn, salary_id, payload)
        conn.commit()
        return row
    except Exception as exc:
        conn.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc))
    finally:
        conn.close()


@router.delete("/{salary_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_salary(salary_id: int):
    conn = get_mysql_conn()
    try:
        PayrollRepository().delete_salary(conn, salary_id)
        conn.commit()
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    except Exception as exc:
        conn.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc))
    finally:
        conn.close()
