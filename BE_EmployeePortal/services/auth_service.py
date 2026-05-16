from fastapi import HTTPException, status
from repositories.auth_repository import AuthRepository
from schemas.auth import BootstrapAdminRequest, ChangePasswordRequest, LoginRequest, RegisterRequest, TokenResponse
from security.jwt import create_access_token
from security.passwords import hash_password, verify_password

class AuthService:
    def __init__(self):
        self.auth_repo = AuthRepository()

    def reset_password_flow(self, user_id: int, new_password: str):
        """Standardized flow: Reset password + Clear all related requests"""
        user = self.auth_repo.get_user_by_id(user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
            
        hashed = hash_password(new_password)
        self.auth_repo.update_password(user_id, hashed)
        
        # Comprehensive cleanup
        self.auth_repo.clear_reset_requests_for_user(user_id, user["Username"])
        
        self.auth_repo.insert_audit_log(user_id, "ADMIN_RESET_PASSWORD", f"/auth/users/{user_id}/reset-password", "SUCCESS")
        return {"message": "Mật khẩu đã được đặt lại và các yêu cầu đã được dọn dẹp sạch sẽ"}

    def delete_account_flow(self, user_id: int, requester_id: int):
        if user_id == requester_id:
            raise HTTPException(status_code=400, detail="Bạn không thể tự xóa tài khoản của chính mình")
            
        self.auth_repo.delete_user_completely(user_id)
        return {"message": "Tài khoản và toàn bộ dữ liệu liên quan đã được xóa vĩnh viễn"}

    def get_reset_requests(self):
        return self.auth_repo.get_active_reset_requests()

    def request_password_reset(self, username: str):
        user = self.auth_repo.get_user_by_username(username)
        if user:
            self.auth_repo.create_reset_request(user["UserID"], username)
        return {"message": "Yêu cầu của bạn đã được gửi tới Quản trị viên"}

    # Existing methods kept for compatibility
    def create_account_flow(self, payload: dict):
        username = payload.get("username")
        password = payload.get("password")
        role_name = payload.get("role_name", "Employee")
        employee_id = payload.get("employee_id")
        
        if not username or not password:
            raise HTTPException(status_code=400, detail="Thiếu tên đăng nhập hoặc mật khẩu")
            
        try:
            hashed = hash_password(password)
            self.auth_repo.create_user(username, hashed, role_name, int(employee_id) if employee_id else None)
            return {"message": "Tài khoản đã được tạo thành công"}
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))

    def assign_account_flow(self, user_id: int, payload: dict):
        employee_id = payload.get("employee_id")
        role_name = payload.get("role_name")
        
        try:
            updated_data = self.auth_repo.update_user_assignment(
                user_id, 
                int(employee_id) if employee_id else None, 
                role_name
            )
            
            if not updated_data:
                raise HTTPException(status_code=404, detail="Không tìm thấy tài khoản")
                
            return updated_data
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))

    def login(self, credentials: LoginRequest) -> TokenResponse:
        user = self.auth_repo.get_user_by_username(credentials.username)
        if user is None or not verify_password(credentials.password, user["PasswordHash"]):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username or password")
        return self._token_response(user)

    def _token_response(self, user: dict) -> TokenResponse:
        token = create_access_token({
            "sub": str(user["UserID"]),
            "role": user["RoleName"],
            "employee_id": user["EmployeeID"],
        })
        return TokenResponse(
            access_token=token,
            UserID=user["UserID"],
            Username=user["Username"],
            Role=self._role_name_to_frontend_role(user["RoleName"]),
            RoleName=user["RoleName"],
            EmployeeID=user["EmployeeID"],
        )

    def _role_name_to_frontend_role(self, role_name: str) -> str:
        if role_name == "Admin": return "admin"
        if role_name in ("HR Manager", "Payroll Manager"): return "manager"
        return "employee"
