from fastapi import HTTPException, status

from repositories.auth_repository import AuthRepository
from schemas.auth import BootstrapAdminRequest, LoginRequest, RegisterRequest, TokenResponse
from security.jwt import create_access_token
from security.passwords import hash_password, verify_password


class AuthService:
    def __init__(self):
        self.auth_repo = AuthRepository()

    def login(self, credentials: LoginRequest) -> TokenResponse:
        user = self.auth_repo.get_user_by_username(credentials.username)
        if user is None or not verify_password(credentials.password, user["PasswordHash"]):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username or password")

        return self._token_response(user)

    def register(self, request: RegisterRequest) -> TokenResponse:
        if self.auth_repo.get_user_by_username(request.username) is not None:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Username already exists")

        role_name = self._frontend_role_to_role_name(request.role)
        employee_id = request.EmployeeID if request.role == "employee" else None
        user_id = self.auth_repo.create_user(
            username=request.username,
            password_hash=hash_password(request.password),
            role_name=role_name,
            employee_id=employee_id,
        )
        user = self.auth_repo.get_user_by_id(user_id)
        return self._token_response(user.model_dump())

    def bootstrap_admin(self, request: BootstrapAdminRequest):
        if self.auth_repo.user_count() > 0:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Auth DB already has users")
        user_id = self.auth_repo.create_user(
            username=request.username,
            password_hash=hash_password(request.password),
            role_name="Admin",
        )
        return {"UserID": user_id, "Username": request.username, "RoleName": "Admin"}

    def assign_user(self, user_id: int, role_name: str | None, employee_id: int | None):
        user = self.auth_repo.get_user_by_id(user_id)
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        self.auth_repo.update_user_assignment(user_id, role_name, employee_id)
        return {"message": "Account updated successfully"}

    def _token_response(self, user: dict) -> TokenResponse:
        token = create_access_token(
            {
                "sub": str(user["UserID"]),
                "role": user["RoleName"],
                "employee_id": user["EmployeeID"],
            }
        )
        return TokenResponse(
            access_token=token,
            UserID=user["UserID"],
            Username=user["Username"],
            Role=self._role_name_to_frontend_role(user["RoleName"]),
            RoleName=user["RoleName"],
            EmployeeID=user["EmployeeID"],
        )

    @staticmethod
    def _frontend_role_to_role_name(role: str) -> str:
        return {
            "admin": "Admin",
            "manager": "HR Manager",
            "employee": "Employee",
        }[role]

    @staticmethod
    def _role_name_to_frontend_role(role_name: str) -> str:
        if role_name == "Admin":
            return "admin"
        if role_name in ("HR Manager", "Payroll Manager"):
            return "manager"
        return "employee"
