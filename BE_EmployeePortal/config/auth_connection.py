import os
import sqlite3
from pathlib import Path


AUTH_DB_PATH = Path(os.getenv("AUTH_DB_PATH", Path(__file__).resolve().parents[1] / "auth.db"))


def get_auth_conn():
    conn = sqlite3.connect(AUTH_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_auth_db():
    conn = get_auth_conn()
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS Roles (
                RoleID INTEGER PRIMARY KEY AUTOINCREMENT,
                RoleName TEXT NOT NULL UNIQUE
            )
            """
        )
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS Users (
                UserID INTEGER PRIMARY KEY AUTOINCREMENT,
                Username TEXT NOT NULL UNIQUE,
                PasswordHash TEXT NOT NULL,
                RoleID INTEGER NOT NULL,
                EmployeeID INTEGER NULL,
                IsActive INTEGER NOT NULL DEFAULT 1,
                FOREIGN KEY (RoleID) REFERENCES Roles(RoleID)
            )
            """
        )
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS AuditLogs (
                LogID INTEGER PRIMARY KEY AUTOINCREMENT,
                Timestamp TEXT NOT NULL,
                UserID INTEGER NULL,
                Action TEXT NOT NULL,
                Endpoint TEXT NOT NULL,
                Status TEXT NOT NULL,
                IP TEXT NULL
            )
            """
        )
        for role in ("Admin", "HR Manager", "Payroll Manager", "Employee"):
            cursor.execute("INSERT OR IGNORE INTO Roles (RoleName) VALUES (?)", (role,))
        conn.commit()
    finally:
        conn.close()
