from fastapi import APIRouter, HTTPException, Response, status
from pydantic import BaseModel, Field

from config.mysql_connection import get_mysql_conn
from config.sqlserver_connection import get_sqlserver_conn
from repositories.hr_repository import HrRepository


router = APIRouter(prefix="/departments", tags=["Departments"])


class DepartmentRequest(BaseModel):
    DepartmentID: int | None = None
    DepartmentName: str = Field(..., min_length=1, max_length=255)


@router.get("/")
def get_departments():
    conn = get_sqlserver_conn()
    try:
        return HrRepository().list_departments(conn)
    finally:
        conn.close()


@router.post("/", status_code=status.HTTP_201_CREATED)
def add_department(department: DepartmentRequest):
    sql_conn = get_sqlserver_conn()
    mysql_conn = get_mysql_conn()
    repo = HrRepository()
    try:
        department_id = department.DepartmentID or repo.next_department_id(sql_conn)
        repo.create_department(sql_conn, department_id, department.DepartmentName)
        mysql_conn.cursor().execute(
            "INSERT INTO departments_payroll (DepartmentID, DepartmentName) VALUES (%s, %s)",
            (department_id, department.DepartmentName),
        )
        sql_conn.commit()
        mysql_conn.commit()
        return {"DepartmentID": department_id, "DepartmentName": department.DepartmentName}
    except Exception as exc:
        sql_conn.rollback()
        mysql_conn.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc))
    finally:
        sql_conn.close()
        mysql_conn.close()


@router.put("/{department_id}")
def update_department(department_id: int, department: DepartmentRequest):
    sql_conn = get_sqlserver_conn()
    mysql_conn = get_mysql_conn()
    try:
        HrRepository().update_department(sql_conn, department_id, department.DepartmentName)
        mysql_conn.cursor().execute(
            "UPDATE departments_payroll SET DepartmentName = %s WHERE DepartmentID = %s",
            (department.DepartmentName, department_id),
        )
        sql_conn.commit()
        mysql_conn.commit()
        return {"DepartmentID": department_id, "DepartmentName": department.DepartmentName}
    except Exception as exc:
        sql_conn.rollback()
        mysql_conn.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc))
    finally:
        sql_conn.close()
        mysql_conn.close()


@router.delete("/{department_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_department(department_id: int):
    sql_conn = get_sqlserver_conn()
    mysql_conn = get_mysql_conn()
    repo = HrRepository()
    try:
        if repo.department_has_employees(sql_conn, department_id):
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Department still has employees")
        repo.delete_department(sql_conn, department_id)
        mysql_conn.cursor().execute("DELETE FROM departments_payroll WHERE DepartmentID = %s", (department_id,))
        sql_conn.commit()
        mysql_conn.commit()
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    except HTTPException:
        sql_conn.rollback()
        mysql_conn.rollback()
        raise
    except Exception as exc:
        sql_conn.rollback()
        mysql_conn.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc))
    finally:
        sql_conn.close()
        mysql_conn.close()
