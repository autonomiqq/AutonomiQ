from fastapi import APIRouter, Request, BackgroundTasks
from pydantic import BaseModel
from typing import Optional, Any, Dict
from logger import logger

router = APIRouter()

class FrontendErrorSchema(BaseModel):
    error: str
    componentStack: Optional[str] = None
    url: str
    userAgent: str
    user_id: Optional[str] = None
    additional_context: Optional[Dict[str, Any]] = None

@router.post("/frontend-error", status_code=202)
async def log_frontend_error(error_data: FrontendErrorSchema, request: Request, background_tasks: BackgroundTasks):
    client_ip = request.client.host if request.client else "unknown"
    
    # We log this directly into the structlog sink so it groups natively with backend traces 
    # if correlated by user_id/session_id
    logger.error("FRONTEND_CRASH", 
                 error=error_data.error, 
                 component_stack=error_data.componentStack,
                 url=error_data.url,
                 client_ip=client_ip,
                 user_id=error_data.user_id,
                 user_agent=error_data.userAgent,
                 additional_context=error_data.additional_context)
                 
    return {"status": "logged"}
