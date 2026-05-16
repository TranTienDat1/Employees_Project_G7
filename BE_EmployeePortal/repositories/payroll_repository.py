from typing import Any, Dict, List

from schemas.employees import EmployeePayrollMirror


class PayrollRepository:
    def list_salaries(self, conn) -> List[Dict[str, Any]]:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT SalaryID, EmployeeID, BaseSalary, Bonus, Deductions, NetSalary, SalaryMonth
            FROM salaries
            ORDER BY SalaryMonth DESC, EmployeeID
            """
        )
        return [self._salary_row(row) for row in cursor.fetchall()]

    def upsert_salary(self, conn, payload: Dict[str, Any]) -> Dict[str, Any]:
        net_salary = float(payload["BaseSalary"]) + float(payload.get("Bonus", 0)) - float(payload.get("Deductions", 0))
        cursor = conn.cursor()
        cursor.execute(
            "SELECT SalaryID FROM salaries WHERE EmployeeID = %s AND SalaryMonth = %s",
            (payload["EmployeeID"], payload["SalaryMonth"]),
        )
        existing = cursor.fetchone()
        if existing:
            salary_id = existing[0]
            cursor.execute(
                """
                UPDATE salaries
                SET BaseSalary = %s, Bonus = %s, Deductions = %s, NetSalary = %s
                WHERE SalaryID = %s
                """,
                (payload["BaseSalary"], payload.get("Bonus", 0), payload.get("Deductions", 0), net_salary, salary_id),
            )
        else:
            cursor.execute(
                """
                INSERT INTO salaries (EmployeeID, BaseSalary, Bonus, Deductions, NetSalary, SalaryMonth)
                VALUES (%s, %s, %s, %s, %s, %s)
                """,
                (
                    payload["EmployeeID"],
                    payload["BaseSalary"],
                    payload.get("Bonus", 0),
                    payload.get("Deductions", 0),
                    net_salary,
                    payload["SalaryMonth"],
                ),
            )
            salary_id = cursor.lastrowid
        return self.get_salary(conn, salary_id)

    def create_salary(self, conn, payload: Dict[str, Any]) -> Dict[str, Any]:
        return self.upsert_salary(conn, payload)

    def get_salary(self, conn, salary_id: int) -> Dict[str, Any]:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT SalaryID, EmployeeID, BaseSalary, Bonus, Deductions, NetSalary, SalaryMonth
            FROM salaries
            WHERE SalaryID = %s
            """,
            (salary_id,),
        )
        row = cursor.fetchone()
        return self._salary_row(row) if row else {}

    def update_salary(self, conn, salary_id: int, payload: Dict[str, Any]) -> Dict[str, Any]:
        net_salary = float(payload["BaseSalary"]) + float(payload.get("Bonus", 0)) - float(payload.get("Deductions", 0))
        conn.cursor().execute(
            """
            UPDATE salaries
            SET EmployeeID = %s, BaseSalary = %s, Bonus = %s, Deductions = %s,
                NetSalary = %s, SalaryMonth = %s
            WHERE SalaryID = %s
            """,
            (
                payload["EmployeeID"],
                payload["BaseSalary"],
                payload.get("Bonus", 0),
                payload.get("Deductions", 0),
                net_salary,
                payload["SalaryMonth"],
                salary_id,
            ),
        )
        return self.get_salary(conn, salary_id)

    def delete_salary(self, conn, salary_id: int) -> None:
        conn.cursor().execute("DELETE FROM salaries WHERE SalaryID = %s", (salary_id,))

    def list_attendance(self, conn) -> List[Dict[str, Any]]:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT AttendanceID, EmployeeID, WorkDays, LeaveDays, AbsentDays, AttendanceMonth
            FROM attendance
            ORDER BY AttendanceMonth DESC, EmployeeID
            """
        )
        return [self._attendance_row(row) for row in cursor.fetchall()]

    def upsert_attendance(self, conn, payload: Dict[str, Any]) -> Dict[str, Any]:
        month = payload.get("AttendanceMonth") or payload.get("Month")
        cursor = conn.cursor()
        cursor.execute(
            "SELECT AttendanceID FROM attendance WHERE EmployeeID = %s AND AttendanceMonth = %s",
            (payload["EmployeeID"], month),
        )
        existing = cursor.fetchone()
        if existing:
            attendance_id = existing[0]
            cursor.execute(
                """
                UPDATE attendance
                SET WorkDays = %s, LeaveDays = %s, AbsentDays = %s
                WHERE AttendanceID = %s
                """,
                (payload.get("WorkDays", 0), payload.get("LeaveDays", 0), payload.get("AbsentDays", 0), attendance_id),
            )
        else:
            cursor.execute(
                """
                INSERT INTO attendance (EmployeeID, WorkDays, LeaveDays, AbsentDays, AttendanceMonth)
                VALUES (%s, %s, %s, %s, %s)
                """,
                (payload["EmployeeID"], payload.get("WorkDays", 0), payload.get("LeaveDays", 0), payload.get("AbsentDays", 0), month),
            )
            attendance_id = cursor.lastrowid
        cursor.execute(
            """
            SELECT AttendanceID, EmployeeID, WorkDays, LeaveDays, AbsentDays, AttendanceMonth
            FROM attendance
            WHERE AttendanceID = %s
            """,
            (attendance_id,),
        )
        return self._attendance_row(cursor.fetchone())

    def upsert_employee_mirror(self, conn, employee: EmployeePayrollMirror) -> None:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO employees_payroll (EmployeeID, FullName, DepartmentID, PositionID, Status)
            VALUES (%s, %s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
                FullName = VALUES(FullName),
                DepartmentID = VALUES(DepartmentID),
                PositionID = VALUES(PositionID),
                Status = VALUES(Status)
            """,
            (
                employee.EmployeeID,
                employee.FullName,
                employee.DepartmentID,
                employee.PositionID,
                employee.Status,
            ),
        )

    def delete_employee_mirror(self, conn, employee_id: int) -> None:
        conn.cursor().execute("DELETE FROM employees_payroll WHERE EmployeeID = %s", (employee_id,))

    def has_salaries(self, conn, employee_id: int) -> bool:
        cursor = conn.cursor()
        cursor.execute("SELECT 1 FROM salaries WHERE EmployeeID = %s LIMIT 1", (employee_id,))
        return cursor.fetchone() is not None

    def salary_history(self, conn, employee_id: int) -> List[Dict[str, Any]]:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT BaseSalary, Bonus, Deductions, NetSalary, SalaryMonth
            FROM salaries
            WHERE EmployeeID = %s
            ORDER BY SalaryMonth DESC
            """,
            (employee_id,),
        )
        return [
            {
                "BaseSalary": row[0],
                "Bonus": row[1],
                "Deductions": row[2],
                "NetSalary": row[3],
                "SalaryMonth": row[4],
            }
            for row in cursor.fetchall()
        ]

    def payroll_report(self, conn) -> Dict[str, Any]:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT ep.DepartmentID, dp.DepartmentName, COUNT(DISTINCT ep.EmployeeID),
                   COALESCE(SUM(s.NetSalary), 0)
            FROM employees_payroll ep
            LEFT JOIN departments_payroll dp ON dp.DepartmentID = ep.DepartmentID
            LEFT JOIN salaries s ON s.EmployeeID = ep.EmployeeID
            GROUP BY ep.DepartmentID, dp.DepartmentName
            ORDER BY ep.DepartmentID
            """
        )
        by_department = [
            {
                "DepartmentID": row[0],
                "DepartmentName": row[1],
                "EmployeeCount": row[2],
                "TotalNetSalary": float(row[3] or 0),
            }
            for row in cursor.fetchall()
        ]
        cursor.execute("SELECT COALESCE(SUM(NetSalary), 0), COALESCE(AVG(NetSalary), 0) FROM salaries")
        total, average = cursor.fetchone()
        return {
            "TotalPayroll": float(total or 0),
            "AverageNetSalary": float(average or 0),
            "ByDepartment": by_department,
        }

    def excessive_leave(self, conn, threshold: int) -> List[Dict[str, Any]]:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT EmployeeID, LeaveDays, AttendanceMonth
            FROM attendance
            WHERE LeaveDays > %s
            ORDER BY LeaveDays DESC
            """,
            (threshold,),
        )
        return [{"EmployeeID": row[0], "LeaveDays": row[1], "Month": row[2], "AttendanceMonth": row[2]} for row in cursor.fetchall()]

    def salary_volatility(self, conn, percent_threshold: float) -> List[Dict[str, Any]]:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT s1.EmployeeID, s1.SalaryMonth, s1.NetSalary, MAX(s2.SalaryMonth) AS PreviousMonth
            FROM salaries s1
            JOIN salaries s2
              ON s2.EmployeeID = s1.EmployeeID
             AND s2.SalaryMonth < s1.SalaryMonth
            GROUP BY s1.EmployeeID, s1.SalaryMonth, s1.NetSalary
            """
        )
        latest_pairs = cursor.fetchall()
        alerts = []
        for employee_id, salary_month, net_salary, previous_month in latest_pairs:
            cursor.execute(
                """
                SELECT NetSalary
                FROM salaries
                WHERE EmployeeID = %s AND SalaryMonth = %s
                """,
                (employee_id, previous_month),
            )
            prev_row = cursor.fetchone()
            if not prev_row or not prev_row[0]:
                continue
            previous_salary = float(prev_row[0])
            current_salary = float(net_salary or 0)
            change_percent = abs(current_salary - previous_salary) / previous_salary * 100
            if change_percent > percent_threshold:
                alerts.append(
                    {
                        "EmployeeID": employee_id,
                        "SalaryMonth": salary_month,
                        "PreviousMonth": previous_month,
                        "PreviousNetSalary": previous_salary,
                        "CurrentNetSalary": current_salary,
                        "ChangePercent": round(change_percent, 2),
                    }
                )
        return alerts

    @staticmethod
    def _salary_row(row) -> Dict[str, Any]:
        return {
            "SalaryID": row[0],
            "EmployeeID": row[1],
            "BaseSalary": row[2],
            "Bonus": row[3],
            "Deductions": row[4],
            "NetSalary": row[5],
            "SalaryMonth": row[6],
        }

    @staticmethod
    def _attendance_row(row) -> Dict[str, Any]:
        return {
            "AttendanceID": row[0],
            "EmployeeID": row[1],
            "WorkDays": row[2],
            "LeaveDays": row[3],
            "AbsentDays": row[4],
            "Month": row[5],
            "AttendanceMonth": row[5],
        }
