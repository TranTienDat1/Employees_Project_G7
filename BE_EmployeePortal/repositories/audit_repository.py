from datetime import datetime, timezone
from typing import Optional

from config.auth_connection import get_auth_conn


class AuditRepository:
    def write_log(self, user_id: Optional[int], action: str, endpoint: str, status: str, ip: Optional[str]) -> None:
        conn = get_auth_conn()
        try:
            conn.execute(
                """
                INSERT INTO AuditLogs (Timestamp, UserID, Action, Endpoint, Status, IP)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (datetime.now(timezone.utc).isoformat(), user_id, action, endpoint, status, ip),
            )
            conn.commit()
        finally:
            conn.close()
