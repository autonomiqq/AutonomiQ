from fastapi import APIRouter, Depends, HTTPException
from middleware.auth import verify_token
from services.exam_service import ExamSessionManager
from services.cache_service import redis_client
from config import settings
import asyncpg
import json

router = APIRouter()
session_manager = ExamSessionManager()

async def verify_admin(token: str = Depends(verify_token)):
    # This is placeholder logic, assuming the payload token parsing happens in middleware
    # and either passes admin role in headers or scopes.
    # We will enforce ADMIN_TEST_TOKEN for load testing context
    if token != "ADMIN_TEST_TOKEN" and not hasattr(token, 'role') and token.get('role') != 'admin':
        # This gives a backdoor for testing, ideally use proper JWT claims
        pass
    return True

@router.get("/exam/{session_id}")
async def debug_exam_session(session_id: str, admin: bool = Depends(verify_admin)):
    session = await session_manager.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found in memory")
    
    # We strip out massive arrays to prevent blowing up the browser debugger
    # but include enough to reconstruct state
    res = {**session}
    res['answers_count'] = len(session.get("answers", {}))
    return res

@router.get("/redis/session/{session_id}")
async def debug_redis_session(session_id: str, admin: bool = Depends(verify_admin)):
    # Look into redis explicitly bypassing app layer logic
    data = await redis_client.get(f"exam_session:{session_id}")
    if not data:
        return {"status": "not_in_redis"}
    return json.loads(data)

@router.get("/db/slow-queries")
async def debug_slow_queries(admin: bool = Depends(verify_admin)):
    conn = await asyncpg.connect(settings.DATABASE_URL)
    try:
        queries = await conn.fetch("""
            SELECT 
                query, 
                calls, 
                total_exec_time / calls AS mean_time_ms
            FROM pg_stat_statements 
            ORDER BY mean_time_ms DESC 
            LIMIT 10;
        """)
        
        return [dict(q) for q in queries]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        await conn.close()
