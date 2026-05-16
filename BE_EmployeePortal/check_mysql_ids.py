import mysql.connector
import os

def check_ids():
    conn = mysql.connector.connect(
        host='localhost',
        user='root',
        password='123456',
        database='payroll' 
    )
    cursor = conn.cursor()
    cursor.execute("SELECT EmployeeID, FullName FROM employees_payroll ORDER BY EmployeeID")
    import sys
    for row in cursor.fetchall():
        sys.stdout.buffer.write(f"ID: {row[0]}, Name: {row[1]}\n".encode('utf-8'))
    conn.close()

if __name__ == "__main__":
    check_ids()
