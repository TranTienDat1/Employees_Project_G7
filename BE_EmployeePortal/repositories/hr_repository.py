from typing import Any, Dict, List, Optional

from schemas.employees import EmployeeCreate, EmployeePayrollMirror, EmployeeUpdate


class HrRepository:
    def next_employee_id(self, conn) -> int:
        cursor = conn.cursor()
        cursor.execute("SELECT COALESCE(MAX(EmployeeID), 0) + 1 FROM Employees")
        return int(cursor.fetchone()[0])

    def next_department_id(self, conn) -> int:
        cursor = conn.cursor()
        cursor.execute("SELECT COALESCE(MAX(DepartmentID), 0) + 1 FROM Departments")
        return int(cursor.fetchone()[0])

    def list_employees(self, conn) -> List[Dict[str, Any]]:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT EmployeeID, FullName, DateOfBirth, Gender, PhoneNumber, Email,
                   HireDate, DepartmentID, PositionID, Status
            FROM Employees
            """
        )
        return [self._employee_row(row) for row in cursor.fetchall()]

    def get_employee(self, conn, employee_id: int) -> Optional[Dict[str, Any]]:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT EmployeeID, FullName, DateOfBirth, Gender, PhoneNumber, Email,
                   HireDate, DepartmentID, PositionID, Status
            FROM Employees
            WHERE EmployeeID = %s
            """,
            (employee_id,),
        )
        row = cursor.fetchone()
        return self._employee_row(row) if row else None

    def create_employee(self, conn, employee: EmployeeCreate) -> None:
        cursor = conn.cursor()
        cursor.execute("SET IDENTITY_INSERT Employees ON")
        cursor.execute(
            """
            INSERT INTO Employees (
                EmployeeID, FullName, DateOfBirth, Gender, PhoneNumber, Email,
                HireDate, DepartmentID, PositionID, Status
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                employee.EmployeeID,
                employee.FullName,
                employee.DateOfBirth,
                employee.Gender,
                employee.PhoneNumber,
                employee.Email,
                employee.HireDate,
                employee.DepartmentID,
                employee.PositionID,
                employee.Status,
            ),
        )
        cursor.execute("SET IDENTITY_INSERT Employees OFF")

    def update_employee(self, conn, employee_id: int, employee: EmployeeUpdate) -> None:
        values = employee.model_dump(exclude_unset=True)
        if not values:
            return
        assignments = ", ".join(f"{column} = %s" for column in values.keys())
        params = list(values.values()) + [employee_id]
        conn.cursor().execute(f"UPDATE Employees SET {assignments} WHERE EmployeeID = %s", params)

    def delete_employee(self, conn, employee_id: int) -> None:
        conn.cursor().execute("DELETE FROM Employees WHERE EmployeeID = %s", (employee_id,))

    def list_departments(self, conn) -> List[Dict[str, Any]]:
        cursor = conn.cursor()
        cursor.execute("SELECT DepartmentID, DepartmentName FROM Departments ORDER BY DepartmentID")
        return [{"DepartmentID": row[0], "DepartmentName": row[1]} for row in cursor.fetchall()]

    def create_department(self, conn, department_id: int, department_name: str) -> None:
        conn.cursor().execute(
            "INSERT INTO Departments (DepartmentID, DepartmentName) VALUES (%s, %s)",
            (department_id, department_name),
        )

    def update_department(self, conn, department_id: int, department_name: str) -> None:
        conn.cursor().execute(
            "UPDATE Departments SET DepartmentName = %s WHERE DepartmentID = %s",
            (department_name, department_id),
        )

    def delete_department(self, conn, department_id: int) -> None:
        conn.cursor().execute("DELETE FROM Departments WHERE DepartmentID = %s", (department_id,))

    def department_has_employees(self, conn, department_id: int) -> bool:
        cursor = conn.cursor()
        cursor.execute("SELECT TOP 1 1 FROM Employees WHERE DepartmentID = %s", (department_id,))
        return cursor.fetchone() is not None

    def list_positions(self, conn) -> List[Dict[str, Any]]:
        cursor = conn.cursor()
        cursor.execute("SELECT PositionID, PositionName FROM Positions ORDER BY PositionID")
        return [{"PositionID": row[0], "PositionName": row[1]} for row in cursor.fetchall()]

    def department_exists(self, conn, department_id: int) -> bool:
        cursor = conn.cursor()
        cursor.execute("SELECT 1 FROM Departments WHERE DepartmentID = %s", (department_id,))
        return cursor.fetchone() is not None

    def position_exists(self, conn, position_id: int) -> bool:
        cursor = conn.cursor()
        cursor.execute("SELECT 1 FROM Positions WHERE PositionID = %s", (position_id,))
        return cursor.fetchone() is not None

    def has_dividends(self, conn, employee_id: int) -> bool:
        cursor = conn.cursor()
        cursor.execute("SELECT TOP 1 1 FROM Dividends WHERE EmployeeID = %s", (employee_id,))
        return cursor.fetchone() is not None

    def mirror_from_employee(self, employee: Dict[str, Any]) -> EmployeePayrollMirror:
        return EmployeePayrollMirror(
            EmployeeID=employee["EmployeeID"],
            FullName=employee["FullName"],
            DepartmentID=employee["DepartmentID"],
            PositionID=employee["PositionID"],
            Status=employee["Status"],
        )

    def hr_report(self, conn) -> Dict[str, Any]:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT e.DepartmentID, d.DepartmentName, COUNT(*) AS TotalEmployees
            FROM Employees e
            LEFT JOIN Departments d ON d.DepartmentID = e.DepartmentID
            GROUP BY e.DepartmentID, d.DepartmentName
            ORDER BY e.DepartmentID
            """
        )
        by_department = [
            {"DepartmentID": row[0], "DepartmentName": row[1], "TotalEmployees": row[2]}
            for row in cursor.fetchall()
        ]
        cursor.execute(
            """
            SELECT e.Status, COUNT(*) AS TotalEmployees
            FROM Employees e
            GROUP BY e.Status
            """
        )
        by_status = [{"Status": row[0], "TotalEmployees": row[1]} for row in cursor.fetchall()]
        return {
            "TotalEmployees": sum(item["TotalEmployees"] for item in by_department),
            "ByDepartment": by_department,
            "ByStatus": by_status,
        }

    def work_anniversaries(self, conn) -> List[Dict[str, Any]]:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT EmployeeID, FullName, HireDate
            FROM Employees
            WHERE HireDate IS NOT NULL
              AND MONTH(HireDate) = MONTH(GETDATE())
              AND DAY(HireDate) = DAY(GETDATE())
            """
        )
        return [{"EmployeeID": row[0], "FullName": row[1], "HireDate": row[2]} for row in cursor.fetchall()]

    @staticmethod
    def _employee_row(row) -> Dict[str, Any]:
        return {
            "EmployeeID": row[0],
            "FullName": row[1],
            "DateOfBirth": row[2],
            "Gender": row[3],
            "PhoneNumber": row[4],
            "Email": row[5],
            "HireDate": row[6],
            "DepartmentID": row[7],
            "PositionID": row[8],
            "Status": row[9],
        }
