from typing import Optional

from config.auth_connection import get_auth_conn
from schemas.auth import CurrentUser


class AuthRepository:
    def user_count(self) -> int:
        conn = get_auth_conn()
        try:
            row = conn.execute("SELECT COUNT(*) AS Total FROM Users").fetchone()
            return int(row["Total"])
        finally:
            conn.close()

    def create_user(self, username: str, password_hash: str, role_name: str, employee_id=None) -> int:
        conn = get_auth_conn()
        try:
            role = conn.execute("SELECT RoleID FROM Roles WHERE RoleName = ?", (role_name,)).fetchone()
            if role is None:
                raise ValueError("Role does not exist")
            cursor = conn.execute(
                """
                INSERT INTO Users (Username, PasswordHash, RoleID, EmployeeID, IsActive)
                VALUES (?, ?, ?, ?, 1)
                """,
                (username, password_hash, role["RoleID"], employee_id),
            )
            conn.commit()
            return int(cursor.lastrowid)
        finally:
            conn.close()

    def get_user_by_username(self, username: str) -> Optional[dict]:
        conn = get_auth_conn()
        try:
            row = conn.execute(
                """
                SELECT u.UserID, u.Username, u.PasswordHash, u.EmployeeID, r.RoleName
                FROM Users u
                JOIN Roles r ON r.RoleID = u.RoleID
                WHERE u.Username = ? AND u.IsActive = 1
                """,
                (username,),
            ).fetchone()
            return dict(row) if row else None
        finally:
            conn.close()

    def get_user_by_id(self, user_id: int) -> Optional[CurrentUser]:
        conn = get_auth_conn()
        try:
            row = conn.execute(
                """
                SELECT u.UserID, u.Username, u.EmployeeID, r.RoleName
                FROM Users u
                JOIN Roles r ON r.RoleID = u.RoleID
                WHERE u.UserID = ? AND u.IsActive = 1
                """,
                (user_id,),
            ).fetchone()
            return CurrentUser(**dict(row)) if row else None
        finally:
            conn.close()
