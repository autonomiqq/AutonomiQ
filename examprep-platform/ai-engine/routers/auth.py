from fastapi import APIRouter, Depends, HTTPException, status
from schemas.auth_schemas import RegisterRequest, LoginRequest, AuthResponse, LoginResponse, UserResponse
from config import get_supabase, settings
from middleware.auth import verify_token
import httpx

router = APIRouter()
supabase = get_supabase()

@router.post("/register", response_model=AuthResponse)
async def register(request: RegisterRequest):
    try:
        res = supabase.auth.sign_up({
            "email": request.email,
            "password": request.password
        })
        if not res.user:
            raise HTTPException(status_code=400, detail="Registration failed")
        
        return AuthResponse(
            user_id=res.user.id,
            email=res.user.email,
            token=res.session.access_token if res.session else "temp_token"
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    try:
        res = supabase.auth.sign_in_with_password({
            "email": request.email,
            "password": request.password
        })
        if not res.session:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        return LoginResponse(
            token=res.session.access_token,
            user=UserResponse(
                id=res.user.id,
                email=res.user.email,
                role=res.user.user_metadata.get("role", "student") if res.user.user_metadata else "student"
            )
        )
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))

@router.get("/me", response_model=UserResponse)
async def get_me(token: str = Depends(verify_token)):
    # verify_token returns the raw token for now, let's fetch user from supabase
    try:
        res = supabase.auth.get_user(token)
        if not res.user:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        return UserResponse(
            id=res.user.id,
            email=res.user.email,
            role=res.user.user_metadata.get("role", "student") if res.user.user_metadata else "student"
        )
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))
