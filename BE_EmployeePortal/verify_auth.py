import sys
sys.path.append('d:/Project_Python/BE_EmployeePortal')

from schemas.auth import UserSignup
from pydantic import ValidationError
from security.passwords import hash_password, verify_password
import sqlite3

def test_validation():
    print("Testing Validation...")
    try:
        UserSignup(username="short", password="too")
        print("FAIL: Should have failed validation")
    except ValidationError as e:
        print("SUCCESS: Caught invalid signup", e.json())

    try:
        UserSignup(username="validuser", password="validpassword123")
        print("SUCCESS: Valid signup passed")
    except ValidationError as e:
        print("FAIL: Valid signup failed", e.json())

def test_hashing():
    print("\nTesting Hashing...")
    pwd = "MySecretPassword123"
    h = hash_password(pwd)
    print("Hash:", h)
    if verify_password(pwd, h):
        print("SUCCESS: Password verified")
    else:
        print("FAIL: Password verification failed")

def check_logs():
    print("\nChecking Logs table...")
    conn = sqlite3.connect('auth.db')
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM Logs")
    rows = cursor.fetchall()
    print(f"Total log entries: {len(rows)}")
    for row in rows:
        print(row)
    conn.close()

if __name__ == "__main__":
    test_validation()
    test_hashing()
    check_logs()
