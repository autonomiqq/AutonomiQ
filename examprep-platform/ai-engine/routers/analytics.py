from fastapi import APIRouter, Depends, HTTPException
from adaptive_engine import AdaptiveEngine
from middleware.auth import verify_token
from typing import List, Dict, Any

router = APIRouter()
engine = AdaptiveEngine()

@router.get("/{user_id}/mastery", response_model=Dict[str, Any])
async def get_mastery(user_id: str, token: str = Depends(verify_token)):
    # In production, this would fetch from Supabase analytics table
    weak_topics = engine.weak_areas(user_id)
    return {
        "user_id": user_id,
        "mastery_score": engine.calculate_ability_score(user_id),
        "weak_topics": weak_topics,
        "recommended_practice": engine.recommended_practice(user_id)
    }

@router.get("/{user_id}/prediction", response_model=Dict[str, Any])
async def get_prediction(user_id: str, company: str, token: str = Depends(verify_token)):
    prediction = engine.predict_exam_score(user_id, company)
    return {
        "user_id": user_id,
        "company": company,
        "prediction": prediction
    }
