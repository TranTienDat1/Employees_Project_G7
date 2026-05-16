import sys
import traceback
sys.path.append('d:/Project_Python/BE_EmployeePortal')

from config.mysql_connection import get_mysql_conn
from repositories.payroll_repository import PayrollRepository

try:
    conn = get_mysql_conn()
    payload = {
        "EmployeeID": 1,
        "AttendanceMonth": "2024-10",
        "WorkDays": 22,
        "LeaveDays": 0,
        "AbsentDays": 0
    }
    repo = PayrollRepository()
    result = repo.upsert_attendance(conn, payload)
    conn.commit()
    print("Success:", result)
except Exception as e:
    print("Exception occurred:")
    traceback.print_exc()
finally:
    if 'conn' in locals() and conn.is_connected():
        conn.close()
