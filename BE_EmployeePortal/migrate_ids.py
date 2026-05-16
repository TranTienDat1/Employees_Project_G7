import pyodbc
import mysql.connector
import sqlite3
import os

def migrate_ids():
    # Mapping configuration
    START_OLD = 262
    START_NEW = 11
    OFFSET = START_OLD - START_NEW # 251
    
    # Connections
    # 1. SQL Server
    sql_conn = pyodbc.connect(
        f"DRIVER={{SQL Server}};SERVER={os.getenv('SQLSERVER_HOST', '127.0.0.1')};"
        f"DATABASE={os.getenv('SQLSERVER_DATABASE', 'HUMAN_2025')};"
        f"UID={os.getenv('SQLSERVER_USER', 'sa')};PWD={os.getenv('SQLSERVER_PASSWORD', '123456')};"
    )
    sql_cursor = sql_conn.cursor()
    
    # 2. MySQL
    mysql_conn = mysql.connector.connect(
        host=os.getenv("MYSQL_HOST", "127.0.0.1"),
        user=os.getenv("MYSQL_USER", "root"),
        password=os.getenv("MYSQL_PASSWORD", "123456"),
        database=os.getenv("MYSQL_DATABASE", "PAYROLL")
    )
    mysql_cursor = mysql_conn.cursor()
    
    # 3. SQLite
    sqlite_conn = sqlite3.connect('auth.db')
    sqlite_cursor = sqlite_conn.cursor()
    
    try:
        # Get employees to migrate
        sql_cursor.execute(f"SELECT EmployeeID FROM Employees WHERE EmployeeID >= {START_OLD}")
        employees = [row[0] for row in sql_cursor.fetchall()]
        print(f"Found {len(employees)} employees to migrate: {employees}")
        
        for old_id in sorted(employees):
            new_id = old_id - OFFSET
            print(f"Migrating {old_id} -> {new_id}...")
            
            # --- 1. SQL Server (Dividends) ---
            sql_cursor.execute("UPDATE Dividends SET EmployeeID = ? WHERE EmployeeID = ?", (new_id, old_id))
            
            # --- 2. MySQL (salaries, attendance, employees_payroll) ---
            mysql_cursor.execute("UPDATE salaries SET EmployeeID = %s WHERE EmployeeID = %s", (new_id, old_id))
            mysql_cursor.execute("UPDATE attendance SET EmployeeID = %s WHERE EmployeeID = %s", (new_id, old_id))
            mysql_cursor.execute("UPDATE employees_payroll SET EmployeeID = %s WHERE EmployeeID = %s", (new_id, old_id))
            
            # --- 3. SQLite (Users) ---
            sqlite_cursor.execute("UPDATE Users SET EmployeeID = ? WHERE EmployeeID = ?", (new_id, old_id))
            
            # --- 4. SQL Server (Employees) ---
            # IDENTITY_INSERT is needed to insert a specific ID
            sql_cursor.execute("SELECT FullName, DateOfBirth, Gender, PhoneNumber, Email, HireDate, DepartmentID, PositionID, Status FROM Employees WHERE EmployeeID = ?", (old_id,))
            row = sql_cursor.fetchone()
            if row:
                # Avoid unique constraint on Email
                sql_cursor.execute("UPDATE Employees SET Email = ? WHERE EmployeeID = ?", ("TMP_" + row[4], old_id))
                
                sql_cursor.execute("SET IDENTITY_INSERT Employees ON")
                sql_cursor.execute(
                    "INSERT INTO Employees (EmployeeID, FullName, DateOfBirth, Gender, PhoneNumber, Email, HireDate, DepartmentID, PositionID, Status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    (new_id, row[0], row[1], row[2], row[3], row[4], row[5], row[6], row[7], row[8])
                )
                sql_cursor.execute("SET IDENTITY_INSERT Employees OFF")
                sql_cursor.execute("DELETE FROM Employees WHERE EmployeeID = ?", (old_id,))

        # Reset IDENTITY seed
        sql_cursor.execute(f"SELECT MAX(EmployeeID) FROM Employees")
        max_id = sql_cursor.fetchone()[0] or 0
        sql_cursor.execute(f"DBCC CHECKIDENT ('Employees', RESEED, {max_id})")

        # Commit all
        sql_conn.commit()
        mysql_conn.commit()
        sqlite_conn.commit()
        print("Migration successful!")
        
    except Exception as e:
        print(f"Error during migration: {e}")
        sql_conn.rollback()
        mysql_conn.rollback()
        sqlite_conn.rollback()
    finally:
        sql_conn.close()
        mysql_conn.close()
        sqlite_conn.close()

if __name__ == "__main__":
    migrate_ids()
