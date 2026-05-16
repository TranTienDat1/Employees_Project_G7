import sqlite3

def check_user():
    conn = sqlite3.connect('auth.db')
    cursor = conn.cursor()
    cursor.execute("SELECT u.Username, r.RoleName FROM Users u JOIN Roles r ON u.RoleID = r.RoleID WHERE u.Username = 'hoangtiendung';")
    row = cursor.fetchone()
    if row:
        print(f"User: {row[0]}, RoleName: {row[1]}")
    else:
        print("User not found")
    conn.close()

if __name__ == "__main__":
    check_user()
