from datetime import date

from fastapi import HTTPException, status

from config.mysql_connection import get_mysql_conn
from config.sqlserver_connection import get_sqlserver_conn
from repositories.hr_repository import HrRepository
from repositories.payroll_repository import PayrollRepository
from schemas.employees import EmployeeCreate, EmployeePayrollMirror, EmployeeUpdate


class EmployeeService:
    def __init__(self):
        self.hr_repo = HrRepository()
        self.payroll_repo = PayrollRepository()

    def list_employees(self):
        conn = get_sqlserver_conn()
        try:
            return self.hr_repo.list_employees(conn)
        finally:
            conn.close()

    def get_employee(self, employee_id: int):
        conn = get_sqlserver_conn()
        try:
            employee = self.hr_repo.get_employee(conn, employee_id)
            if employee is None:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
            return employee
        finally:
            conn.close()

    def create_employee(self, employee: EmployeeCreate):
        sql_conn = get_sqlserver_conn()
        mysql_conn = get_mysql_conn()
        try:
            self._validate_master_refs(sql_conn, employee.DepartmentID, employee.PositionID)
            if self.hr_repo.get_employee(sql_conn, employee.EmployeeID) is not None:
                raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Employee already exists")

            self.hr_repo.create_employee(sql_conn, employee)
            self.hr_repo.upsert_dividend(sql_conn, employee.EmployeeID, employee.DividendAmount)
            self.payroll_repo.upsert_employee_mirror(
                mysql_conn,
                EmployeePayrollMirror(
                    EmployeeID=employee.EmployeeID,
                    FullName=employee.FullName,
                    DepartmentID=employee.DepartmentID,
                    PositionID=employee.PositionID,
                    Status=employee.Status,
                ),
            )
            sql_conn.commit()
            mysql_conn.commit()
            return self.get_employee(employee.EmployeeID)
        except HTTPException:
            sql_conn.rollback()
            mysql_conn.rollback()
            raise
        except Exception as exc:
            sql_conn.rollback()
            mysql_conn.rollback()
            raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Sync failed: {exc}")
        finally:
            sql_conn.close()
            mysql_conn.close()

    def create_employee_from_frontend(self, payload: dict):
        sql_conn = get_sqlserver_conn()
        try:
            employee_id = payload.get("EmployeeID") or self.hr_repo.next_employee_id(sql_conn)
        finally:
            sql_conn.close()

        employee = EmployeeCreate(
            EmployeeID=employee_id,
            FullName=payload["FullName"],
            DateOfBirth=payload.get("DateOfBirth") or date(1990, 1, 1),
            Gender=payload.get("Gender") or "Other",
            PhoneNumber=payload.get("PhoneNumber") or "N/A",
            Email=payload.get("Email") or f"employee{employee_id}@company.local",
            HireDate=payload.get("HireDate") or date.today(),
            DepartmentID=payload["DepartmentID"],
            PositionID=payload["PositionID"],
            Status=payload.get("Status") or "Active",
            DividendAmount=payload.get("DividendAmount") or 0,
        )
        return self.create_employee(employee)

    def update_employee(self, employee_id: int, employee: EmployeeUpdate):
        sql_conn = get_sqlserver_conn()
        mysql_conn = get_mysql_conn()
        try:
            existing = self.hr_repo.get_employee(sql_conn, employee_id)
            if existing is None:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")

            values = employee.model_dump(exclude_unset=True)
            department_id = values.get("DepartmentID", existing["DepartmentID"])
            position_id = values.get("PositionID", existing["PositionID"])
            self._validate_master_refs(sql_conn, department_id, position_id)

            self.hr_repo.update_employee(sql_conn, employee_id, employee)
            if "DividendAmount" in values:
                self.hr_repo.upsert_dividend(sql_conn, employee_id, values["DividendAmount"])
            updated = {**existing, **values}
            self.payroll_repo.upsert_employee_mirror(mysql_conn, self.hr_repo.mirror_from_employee(updated))
            sql_conn.commit()
            mysql_conn.commit()
            return self.get_employee(employee_id)
        except HTTPException:
            sql_conn.rollback()
            mysql_conn.rollback()
            raise
        except Exception as exc:
            sql_conn.rollback()
            mysql_conn.rollback()
            raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Sync failed: {exc}")
        finally:
            sql_conn.close()
            mysql_conn.close()

    def delete_employee(self, employee_id: int):
        sql_conn = get_sqlserver_conn()
        mysql_conn = get_mysql_conn()
        try:
            if self.hr_repo.get_employee(sql_conn, employee_id) is None:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
            if self.payroll_repo.has_salaries(mysql_conn, employee_id):
                raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Employee has salary records")
            if self.hr_repo.has_dividends(sql_conn, employee_id):
                raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Employee has dividend records")

            self.hr_repo.delete_employee(sql_conn, employee_id)
            self.payroll_repo.delete_employee_mirror(mysql_conn, employee_id)
            sql_conn.commit()
            mysql_conn.commit()
            return {"message": "Employee deleted successfully"}
        except HTTPException:
            sql_conn.rollback()
            mysql_conn.rollback()
            raise
        except Exception as exc:
            sql_conn.rollback()
            mysql_conn.rollback()
            raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Delete failed: {exc}")
        finally:
            sql_conn.close()
            mysql_conn.close()

    def _validate_master_refs(self, sql_conn, department_id: int, position_id: int) -> None:
        if not self.hr_repo.department_exists(sql_conn, department_id):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="DepartmentID does not exist in HR DB")
        if not self.hr_repo.position_exists(sql_conn, position_id):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="PositionID does not exist in HR DB")
