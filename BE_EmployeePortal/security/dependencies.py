from typing import Iterable

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from repositories.auth_repository import AuthRepository
from schemas.auth import CurrentUser
from security.jwt import decode_access_token


bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
) -> CurrentUser:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = decode_access_token(credentials.credentials)
    user_id = int(payload.get("sub", 0))
    user_dict = AuthRepository().get_user_by_id(user_id)
    if user_dict is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User no longer active")
    
    user = CurrentUser(**user_dict)
    request.state.user = user
    return user


def require_roles(*roles: str):
    allowed = set(roles)

    def dependency(user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
        if user.RoleName == "Admin" or user.RoleName in allowed:
            return user
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden")

    return dependency


def require_self_or_roles(employee_id: int, user: CurrentUser, roles: Iterable[str]) -> None:
    if user.RoleName == "Admin" or user.RoleName in set(roles):
        return
    if user.RoleName == "Employee" and user.EmployeeID == employee_id:
        return
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden")
