from fastapi import APIRouter, Depends
from config import get_supabase
from middleware.auth import verify_token
from typing import List

router = APIRouter()
supabase = get_supabase()

@router.get("/", response_model=List[dict])
async def list_companies(token: str = Depends(verify_token)):
    res = supabase.table('companies').select('*').execute()
    return res.data if res.data else []

@router.get("/{company_id}", response_model=dict)
async def get_company_by_id(company_id: str, token: str = Depends(verify_token)):
    res = supabase.table('companies').select('*').eq('id', company_id).single().execute()
    # If not found, returning empty dict or raising 404
    return res.data if res.data else {}

@router.get("/{company_id}/pattern", response_model=dict)
async def get_single_pattern(company_id: str, token: str = Depends(verify_token)):
    # Shape: { sections[], total_time, negative_marking }
    # Try to fetch pattern
    p_res = supabase.table('exam_patterns').select('*').eq('company_id', company_id).limit(1).execute()
    if p_res.data:
        pattern = p_res.data[0]
        s_res = supabase.table('exam_sections').select('*').eq('pattern_id', pattern['id']).execute()
        return {
            "sections": s_res.data if s_res.data else [],
            "total_time": pattern.get('total_duration_minutes', 60),
            "negative_marking": 0.25
        }
    return {"sections": [], "total_time": 0, "negative_marking": 0}
