from typing import Optional
import sqlite3
from config.auth_connection import get_auth_conn
from schemas.auth import CurrentUser

class AuthRepository:
    def _execute_query(self, query: str, params: tuple = (), fetch: bool = False, commit: bool = False):
        """Helper method to handle DB connections and execution cleanly"""
        conn = get_auth_conn()
        try:
            conn.row_factory = sqlite3.Row
            cursor = conn.execute(query, params)
            if commit:
                conn.commit()
            if fetch:
                return [dict(row) for row in cursor.fetchall()]
            return cursor
        finally:
            conn.close()

    def get_user_by_id(self, user_id: int) -> Optional[dict]:
        rows = self._execute_query(
            "SELECT u.*, r.RoleName FROM Users u JOIN Roles r ON r.RoleID = u.RoleID WHERE u.UserID = ? AND u.IsActive = 1",
            (user_id,),
            fetch=True
        )
        return rows[0] if rows else None

    def get_user_by_username(self, username: str) -> Optional[dict]:
        rows = self._execute_query(
            "SELECT u.*, r.RoleName FROM Users u JOIN Roles r ON r.RoleID = u.RoleID WHERE u.Username = ? AND u.IsActive = 1",
            (username,),
            fetch=True
        )
        return rows[0] if rows else None

    def list_all_users(self) -> list:
        return self._execute_query(
            "SELECT u.UserID as AccountID, u.Username, u.EmployeeID, r.RoleName FROM Users u JOIN Roles r ON r.RoleID = u.RoleID",
            fetch=True
        )

    def update_password(self, user_id: int, hashed_password: str):
        self._execute_query(
            "UPDATE Users SET PasswordHash = ? WHERE UserID = ?",
            (hashed_password, user_id),
            commit=True
        )

    def create_user(self, username: str, password_hash: str, role_name: str, employee_id: Optional[int] = None):
        # 1. Check for duplicate Username
        existing_username = self.get_user_by_username(username)
        if existing_username:
            raise Exception(f"Tên đăng nhập '{username}' đã tồn tại!")

        # 2. Check for duplicate Employee assignment
        if employee_id:
            existing_emp = self._execute_query("SELECT UserID FROM Users WHERE EmployeeID = ?", (employee_id,), fetch=True)
            if existing_emp:
                raise Exception(f"Nhân viên ID {employee_id} đã được liên kết với một tài khoản khác!")

        # Get RoleID from RoleName
        role_rows = self._execute_query("SELECT RoleID FROM Roles WHERE RoleName = ?", (role_name,), fetch=True)
        role_id = role_rows[0]["RoleID"] if role_rows else 4 # Default to Employee if not found
        
        self._execute_query(
            "INSERT INTO Users (Username, PasswordHash, RoleID, EmployeeID, IsActive) VALUES (?, ?, ?, ?, 1)",
            (username, password_hash, role_id, employee_id),
            commit=True
        )

    def update_user_assignment(self, user_id: int, employee_id: Optional[int], role_name: Optional[str]):
        """Updates both employee link and role in one call with collision check"""
        conn = get_auth_conn()
        try:
            # Check for duplicate Employee assignment (excluding current user)
            if employee_id:
                existing = conn.execute("SELECT UserID, Username FROM Users WHERE EmployeeID = ? AND UserID != ?", (employee_id, user_id)).fetchone()
                if existing:
                    raise Exception(f"Nhân viên này đã được gán cho tài khoản '{existing[1]}'. Vui lòng gỡ liên kết đó trước.")

            if role_name:
                role_rows = conn.execute("SELECT RoleID FROM Roles WHERE RoleName = ?", (role_name,)).fetchall()
                if role_rows:
                    role_id = role_rows[0][0]
                    conn.execute("UPDATE Users SET RoleID = ? WHERE UserID = ?", (role_id, user_id))
            
            conn.execute("UPDATE Users SET EmployeeID = ? WHERE UserID = ?", (employee_id, user_id))
            conn.commit()
            
            # Return updated info
            row = conn.execute(
                "SELECT u.UserID as AccountID, u.EmployeeID, r.RoleName FROM Users u JOIN Roles r ON r.RoleID = u.RoleID WHERE u.UserID = ?", 
                (user_id,)
            ).fetchone()
            return dict(row) if row else None
        finally:
            conn.close()

    def delete_user_completely(self, user_id: int):
        """Deletes user and all their related reset requests in one go"""
        conn = get_auth_conn()
        try:
            conn.execute("DELETE FROM PasswordResetRequests WHERE UserID = ?", (user_id,))
            conn.execute("DELETE FROM Users WHERE UserID = ?", (user_id,))
            conn.commit()
        finally:
            conn.close()

    def create_reset_request(self, user_id: int, username: str):
        self._execute_query(
            "INSERT INTO PasswordResetRequests (UserID, Username) VALUES (?, ?)",
            (user_id, username),
            commit=True
        )

    def get_active_reset_requests(self) -> list:
        return self._execute_query(
            "SELECT * FROM PasswordResetRequests ORDER BY RequestedAt DESC",
            fetch=True
        )

    def clear_reset_requests_for_user(self, user_id: int, username: str):
        self._execute_query(
            "DELETE FROM PasswordResetRequests WHERE UserID = ? OR Username = ?",
            (user_id, username),
            commit=True
        )

    def insert_audit_log(self, user_id: Optional[int], action: str, endpoint: str, status: str):
        import datetime
        timestamp = datetime.datetime.utcnow().isoformat() + "Z"
        self._execute_query(
            "INSERT INTO AuditLogs (Timestamp, UserID, Action, Endpoint, Status) VALUES (?, ?, ?, ?, ?)",
            (timestamp, user_id, action, endpoint, status),
            commit=True
        )
