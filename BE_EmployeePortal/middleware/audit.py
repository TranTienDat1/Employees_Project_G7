from typing import Optional

from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response

from repositories.audit_repository import AuditRepository
from security.jwt import decode_access_token


class AuditLogMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response: Optional[Response] = None
        try:
            response = await call_next(request)
            return response
        finally:
            status_code = response.status_code if response is not None else 500
            status_name = self._status_name(status_code)
            user_id = self._user_id_from_request(request)
            ip = request.client.host if request.client else None
            AuditRepository().write_log(
                user_id=user_id,
                action=request.method,
                endpoint=request.url.path,
                status=status_name,
                ip=ip,
            )

    @staticmethod
    def _status_name(status_code: int) -> str:
        if status_code in (401,):
            return "Unauthorized"
        if status_code in (403,):
            return "Forbidden"
        if 200 <= status_code < 400:
            return "Success"
        return "Error"

    @staticmethod
    def _user_id_from_request(request: Request) -> Optional[int]:
        user = getattr(request.state, "user", None)
        if user is not None:
            if isinstance(user, dict):
                return user.get("UserID")
            return getattr(user, "UserID", None)
        auth = request.headers.get("authorization", "")
        if auth.lower().startswith("bearer "):
            try:
                sub = decode_access_token(auth.split(" ", 1)[1]).get("sub")
                return int(sub) if sub is not None else None
            except Exception:
                return None
        return None
