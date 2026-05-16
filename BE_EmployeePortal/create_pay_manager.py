import sys
sys.path.append('d:/Project_Python/BE_EmployeePortal')
from security.passwords import hash_password
import sqlite3

def create_pay_manager():
    conn = sqlite3.connect('auth.db')
    cursor = conn.cursor()
    
    # Get RoleID for Payroll Manager
    cursor.execute("SELECT RoleID FROM Roles WHERE RoleName = 'Payroll Manager'")
    role = cursor.fetchone()
    if not role:
        print("Payroll Manager role not found")
        return
    role_id = role[0]

    username = "paymaster"
    password = "password123"
    pwd_hash = hash_password(password)
    
    try:
        cursor.execute(
            "INSERT INTO Users (Username, PasswordHash, RoleID, EmployeeID, IsActive) VALUES (?, ?, ?, ?, 1)",
            (username, pwd_hash, role_id, 2)
        )
        conn.commit()
        print(f"Created user: {username}")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    create_pay_manager()
