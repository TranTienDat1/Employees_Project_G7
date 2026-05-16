from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from security.dependencies import get_current_user, require_roles
from services.auth_service import AuthService
from config.auth_connection import get_auth_conn
from schemas.auth import LoginRequest, RegisterRequest

router = APIRouter(prefix="/auth", tags=["Auth"])

class ResetPasswordRequest(BaseModel):
    new_password: str

class ResetRequestPayload(BaseModel):
    username: str

@router.get("/users", dependencies=[Depends(require_roles())])
def list_accounts():
    from repositories.auth_repository import AuthRepository
    return AuthRepository().list_all_users()

@router.post("/users", dependencies=[Depends(require_roles("Admin"))])
def create_account(payload: dict):
    return AuthService().create_account_flow(payload)

@router.put("/users/{user_id}/assign", dependencies=[Depends(require_roles("Admin"))])
def assign_account(user_id: int, payload: dict):
    return AuthService().assign_account_flow(user_id, payload)

@router.put("/users/{user_id}/reset-password", dependencies=[Depends(require_roles("Admin"))])
def reset_password(user_id: int, body: ResetPasswordRequest):
    return AuthService().reset_password_flow(user_id, body.new_password)

@router.delete("/users/{user_id}", dependencies=[Depends(require_roles("Admin"))])
def delete_account(user_id: int, current_user=Depends(get_current_user)):
    return AuthService().delete_account_flow(user_id, current_user.UserID)

@router.post("/reset-request")
def request_reset(payload: ResetRequestPayload):
    return AuthService().request_password_reset(payload.username)

@router.get("/reset-requests", dependencies=[Depends(require_roles("Admin"))])
def get_reset_requests():
    return AuthService().get_reset_requests()

@router.post("/login")
def login(credentials: LoginRequest):
    return AuthService().login(credentials)
