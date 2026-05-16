import mysql.connector
import os

def cleanup_payroll():
    conn = mysql.connector.connect(
        host='localhost',
        user='root',
        password='123456',
        database='payroll' 
    )
    cursor = conn.cursor()
    
    try:
        # 1. Cleanup salaries: Keep only the one with the highest SalaryID for each (EmployeeID, SalaryMonth)
        print("Cleaning up salaries...")
        cursor.execute("""
            DELETE s1 FROM salaries s1
            INNER JOIN salaries s2 
            WHERE s1.SalaryID < s2.SalaryID 
              AND s1.EmployeeID = s2.EmployeeID 
              AND s1.SalaryMonth = s2.SalaryMonth
        """)
        print(f"Removed {cursor.rowcount} duplicate salary records.")
        
        # 2. Cleanup attendance: Keep only the one with the highest AttendanceID for each (EmployeeID, AttendanceMonth)
        print("Cleaning up attendance...")
        cursor.execute("""
            DELETE a1 FROM attendance a1
            INNER JOIN attendance a2 
            WHERE a1.AttendanceID < a2.AttendanceID 
              AND a1.EmployeeID = a2.EmployeeID 
              AND a1.AttendanceMonth = a2.AttendanceMonth
        """)
        print(f"Removed {cursor.rowcount} duplicate attendance records.")
        
        conn.commit()
        print("Cleanup successful!")
        
    except Exception as e:
        print(f"Error: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    cleanup_payroll()
