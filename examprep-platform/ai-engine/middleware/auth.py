from fastapi import Request, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from config import settings
from supabase import create_client, Client

security = HTTPBearer()

async def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Verifies Supabase JWT. In production, this would call Supabase Auth or use a JWKS key."""
    token = credentials.credentials
    # For now, we trust the token in dev, but in production we'd use:
    # supabase.auth.get_user(token)
    return token

def rate_limiter(request: Request):
    # Simplified rate limiter placeholder
    return True
