from pydantic import BaseModel, EmailStr
from typing import Optional, Dict, Any

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    role: Optional[str] = "student"

class AuthResponse(BaseModel):
    user_id: str
    email: str
    token: str

class LoginResponse(BaseModel):
    token: str
    user: UserResponse
