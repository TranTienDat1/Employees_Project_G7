import sys
sys.path.append('d:/Project_Python/BE_EmployeePortal')
from security.passwords import hash_password
import sqlite3

def create_hr_manager():
    conn = sqlite3.connect('auth.db')
    cursor = conn.cursor()
    
    # Get RoleID for HR Manager
    cursor.execute("SELECT RoleID FROM Roles WHERE RoleName = 'HR Manager'")
    role = cursor.fetchone()
    if not role:
        print("HR Manager role not found")
        return
    role_id = role[0]

    username = "hrpro"
    password = "password123"
    pwd_hash = hash_password(password)
    
    try:
        cursor.execute(
            "INSERT INTO Users (Username, PasswordHash, RoleID, EmployeeID, IsActive) VALUES (?, ?, ?, ?, 1)",
            (username, pwd_hash, role_id, 3)
        )
        conn.commit()
        print(f"Created user: {username}")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    create_hr_manager()
