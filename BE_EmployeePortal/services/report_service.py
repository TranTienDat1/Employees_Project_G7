from datetime import datetime, timedelta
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

    def alerts(self, current_user: Dict[str, Any], month: str = None):
        sql_conn = get_sqlserver_conn()
        mysql_conn = get_mysql_conn()
        try:
            if not month:
                month = datetime.now().strftime("%Y-%m")
            
            all_employees = self.hr_repo.list_employees(sql_conn)
            all_attendance = self.payroll_repo.list_attendance(mysql_conn)
            all_salaries = self.payroll_repo.list_salaries(mysql_conn)
            
            user_role = current_user.get("RoleName")
            user_emp_id = current_user.get("EmployeeID")
            
            raw_alerts = []
            
            # --- Part 1: Attendance Alerts ---
            # Excessive Absence (> 3 days)
            for att in all_attendance:
                # Use str().startswith() for safe date comparison
                if str(att.get("AttendanceMonth") or "").startswith(month) and int(att.get("AbsentDays", 0)) > 3:
                    emp = next((e for e in all_employees if e["EmployeeID"] == att["EmployeeID"]), None)
                    raw_alerts.append({
                        "Type": "Attendance",
                        "Severity": "Warning",
                        "EmployeeID": att["EmployeeID"],
                        "EmployeeName": emp["FullName"] if emp else "N/A",
                        "Message": f"Nhân viên vắng mặt bất thường ({att['AbsentDays']} ngày)",
                        "Detail": f"Vượt quá ngưỡng cho phép trong tháng {month}",
                        "Category": "Chuyên cần"
                    })

            # --- Part 2: Payroll Alerts (Only Missing Records) ---
            # Compare using startswith to handle both YYYY-MM and YYYY-MM-DD formats
            # Use str() to handle cases where SalaryMonth is a datetime object
            salary_emp_ids = {s["EmployeeID"] for s in all_salaries if str(s.get("SalaryMonth") or "").startswith(month)}
            for emp in all_employees:
                # Expanded list of statuses that REQUIRE a salary record
                pay_required_statuses = [
                    "Working", "Đang làm việc", "Active",
                    "Probation", "Thử việc",
                    "Internship", "Thực tập",
                    "On Leave", "Nghỉ phép"
                ]
                is_working = emp.get("Status") in pay_required_statuses
                if is_working and emp["EmployeeID"] not in salary_emp_ids:
                    raw_alerts.append({
                        "Type": "Payroll",
                        "Severity": "Critical",
                        "EmployeeID": emp["EmployeeID"],
                        "EmployeeName": emp["FullName"],
                        "Message": "Chưa kết xuất bảng lương",
                        "Detail": f"Nhân viên chưa có bản ghi lương cho tháng {month}",
                        "Category": "Tiền lương"
                    })

            # --- Part 3: HR Milestones ---
            now = datetime.now()
            for emp in all_employees:
                # Birthday this month
                dob = emp.get("DateOfBirth")
                if dob and hasattr(dob, 'month') and dob.month == now.month:
                    raw_alerts.append({
                        "Type": "HR",
                        "Severity": "Info",
                        "EmployeeID": emp["EmployeeID"],
                        "EmployeeName": emp["FullName"],
                        "Message": "Sắp đến sinh nhật nhân viên",
                        "Detail": f"Sinh nhật vào ngày {dob.strftime('%d/%m')}",
                        "Category": "Nhân sự"
                    })
                
                # Incomplete profile
                if not emp.get("PhoneNumber") or not emp.get("Gender"):
                    raw_alerts.append({
                        "Type": "HR",
                        "Severity": "Warning",
                        "EmployeeID": emp["EmployeeID"],
                        "EmployeeName": emp["FullName"],
                        "Message": "Hồ sơ chưa hoàn thiện",
                        "Detail": "Thiếu thông tin Số điện thoại hoặc Giới tính",
                        "Category": "Nhân sự"
                    })

            # --- RBAC Filtering ---
            filtered_alerts = []
            for alert in raw_alerts:
                show = False
                if user_role == "Admin":
                    show = True
                elif user_role == "HR Manager":
                    # HR Manager can now see Payroll alerts as well
                    if alert["Type"] in ["HR", "Attendance", "Payroll"]:
                        show = True
                elif user_role == "Payroll Manager":
                    if alert["Type"] in ["Payroll", "Attendance"]:
                        show = True
                elif user_role == "Employee":
                    if alert["EmployeeID"] == user_emp_id:
                        show = True

                
                if show:
                    filtered_alerts.append(alert)
            
            return filtered_alerts
        finally:
            sql_conn.close()
            mysql_conn.close()
