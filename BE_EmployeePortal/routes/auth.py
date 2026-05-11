from fastapi import APIRouter

from schemas.auth import BootstrapAdminRequest, LoginRequest, RegisterRequest, TokenResponse
from services.auth_service import AuthService


router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/login", response_model=TokenResponse)
def login(credentials: LoginRequest):
    return AuthService().login(credentials)


@router.post("/register", response_model=TokenResponse, status_code=201)
def register(request: RegisterRequest):
    return AuthService().register(request)


@router.post("/bootstrap-admin", status_code=201)
def bootstrap_admin(request: BootstrapAdminRequest):
    return AuthService().bootstrap_admin(request)
