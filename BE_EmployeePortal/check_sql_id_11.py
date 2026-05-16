import pyodbc
import os

def check_sql_id():
    conn = pyodbc.connect(
        f"DRIVER={{SQL Server}};SERVER={os.getenv('SQLSERVER_HOST', '127.0.0.1')};"
        f"DATABASE={os.getenv('SQLSERVER_DATABASE', 'HUMAN_2025')};"
        f"UID={os.getenv('SQLSERVER_USER', 'sa')};PWD={os.getenv('SQLSERVER_PASSWORD', '123456')};"
    )
    cursor = conn.cursor()
    cursor.execute("SELECT EmployeeID, FullName FROM Employees WHERE EmployeeID = 11")
    print(cursor.fetchone())
    conn.close()

if __name__ == "__main__":
    check_sql_id()
