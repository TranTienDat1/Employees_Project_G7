from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel, Field

from config.mysql_connection import get_mysql_conn
from config.sqlserver_connection import get_sqlserver_conn
from repositories.hr_repository import HrRepository
from security.dependencies import get_current_user, require_roles


router = APIRouter(prefix="/departments", tags=["Departments"])


class DepartmentRequest(BaseModel):
    DepartmentID: int | None = None
    DepartmentName: str = Field(..., min_length=1, max_length=255)


@router.get("/", dependencies=[Depends(get_current_user)])
def get_departments():
    conn = get_sqlserver_conn()
    try:
        return HrRepository().list_departments(conn)
    finally:
        conn.close()


@router.post("/", status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_roles("HR Manager"))])
def add_department(department: DepartmentRequest):
    sql_conn = get_sqlserver_conn()
    mysql_conn = get_mysql_conn()
    repo = HrRepository()
    try:
        department_id = department.DepartmentID or repo.next_department_id(sql_conn)

        # Lỗi 6: Kiểm tra DepartmentID đã tồn tại chưa
        if repo.department_exists(sql_conn, department_id):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"DepartmentID {department_id} already exists",
            )

        # Lỗi 4: Kiểm tra trùng tên department
        if repo.department_name_exists(sql_conn, department.DepartmentName.strip()):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Department name '{department.DepartmentName}' already exists",
            )

        repo.create_department(sql_conn, department_id, department.DepartmentName)

        # Lỗi 5: Đồng bộ sang MySQL trước khi commit SQL Server
        try:
            mysql_cursor = mysql_conn.cursor()
            mysql_cursor.execute(
                "INSERT INTO departments_payroll (DepartmentID, DepartmentName) VALUES (%s, %s)",
                (department_id, department.DepartmentName),
            )
            mysql_cursor.close()
        except Exception as e:
            print(f"Warning - MySQL Sync Failed: {e}")
            mysql_conn.rollback()

        # Commit cả hai cùng lúc
        sql_conn.commit()
        try:
            mysql_conn.commit()
        except Exception:
            pass

        return {"DepartmentID": department_id, "DepartmentName": department.DepartmentName}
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


@router.put("/{department_id}", dependencies=[Depends(require_roles("HR Manager"))])
def update_department(department_id: int, department: DepartmentRequest):
    sql_conn = get_sqlserver_conn()
    mysql_conn = get_mysql_conn()
    repo = HrRepository()
    try:
        # Lỗi 2: Kiểm tra department có tồn tại không trước khi update
        if not repo.department_exists(sql_conn, department_id):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Department {department_id} not found",
            )

        repo.update_department(sql_conn, department_id, department.DepartmentName)

        # Lỗi 5: Đồng bộ MySQL trước khi commit
        try:
            mysql_cursor = mysql_conn.cursor()
            mysql_cursor.execute(
                "UPDATE departments_payroll SET DepartmentName = %s WHERE DepartmentID = %s",
                (department.DepartmentName, department_id),
            )
            mysql_cursor.close()
        except Exception as e:
            print(f"Warning - MySQL Sync Failed: {e}")
            mysql_conn.rollback()

        # Commit cả hai cùng lúc
        sql_conn.commit()
        try:
            mysql_conn.commit()
        except Exception:
            pass

        return {"DepartmentID": department_id, "DepartmentName": department.DepartmentName}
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


@router.delete("/{department_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_roles("HR Manager"))])
def delete_department(department_id: int):
    sql_conn = get_sqlserver_conn()
    mysql_conn = get_mysql_conn()
    repo = HrRepository()
    try:
        # Kiểm tra department tồn tại
        if not repo.department_exists(sql_conn, department_id):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Department {department_id} not found",
            )

        if repo.department_has_employees(sql_conn, department_id):
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Department still has employees")
        repo.delete_department(sql_conn, department_id)

        # Lỗi 5: Đồng bộ MySQL trước khi commit
        try:
            mysql_cursor = mysql_conn.cursor()
            mysql_cursor.execute("DELETE FROM departments_payroll WHERE DepartmentID = %s", (department_id,))
            mysql_cursor.close()
        except Exception as e:
            print(f"Warning - MySQL Sync Failed: {e}")
            mysql_conn.rollback()

        # Commit cả hai cùng lúc
        sql_conn.commit()
        try:
            mysql_conn.commit()
        except Exception:
            pass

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
