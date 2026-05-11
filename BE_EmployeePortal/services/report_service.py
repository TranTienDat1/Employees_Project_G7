from config.mysql_connection import get_mysql_conn
from config.sqlserver_connection import get_sqlserver_conn
from repositories.hr_repository import HrRepository
from repositories.payroll_repository import PayrollRepository


class ReportService:
    def __init__(self):
        self.hr_repo = HrRepository()
        self.payroll_repo = PayrollRepository()

    def hr_report(self):
        conn = get_sqlserver_conn()
        try:
            return self.hr_repo.hr_report(conn)
        finally:
            conn.close()

    def payroll_report(self):
        conn = get_mysql_conn()
        try:
            return self.payroll_repo.payroll_report(conn)
        finally:
            conn.close()

    def alerts(self, leave_threshold: int = 10, salary_change_threshold: float = 30):
        sql_conn = get_sqlserver_conn()
        mysql_conn = get_mysql_conn()
        try:
            alerts = []
            for item in self.hr_repo.work_anniversaries(sql_conn):
                alerts.append(
                    {
                        "Type": "WorkAnniversary",
                        "EmployeeID": item["EmployeeID"],
                        "Message": f"Work anniversary for {item['FullName']} on {item['HireDate']}",
                        "Data": item,
                    }
                )
            for item in self.payroll_repo.excessive_leave(mysql_conn, leave_threshold):
                alerts.append(
                    {
                        "Type": "ExcessiveLeave",
                        "EmployeeID": item["EmployeeID"],
                        "Message": f"Leave days exceeded threshold: {item['LeaveDays']}",
                        "Data": item,
                    }
                )
            for item in self.payroll_repo.salary_volatility(mysql_conn, salary_change_threshold):
                alerts.append(
                    {
                        "Type": "SalaryVolatility",
                        "EmployeeID": item["EmployeeID"],
                        "Message": f"Salary changed by {item['ChangePercent']}%",
                        "Data": item,
                    }
                )
            return alerts
        finally:
            sql_conn.close()
            mysql_conn.close()
