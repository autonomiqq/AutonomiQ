from fastapi import APIRouter, Depends, HTTPException
from typing import List, Dict, Any
from config import get_supabase
from ollama_client import OllamaClient
from services.ai_quality_check import AIQualityCheckService
from services.quality_pipeline import QualityPipeline
import json

router = APIRouter()
ollama_client = OllamaClient()
supabase = get_supabase()

@router.get("/stats/overview")
async def get_platform_stats():
    # In a real app, these would be complex aggregations
    # Mocking for the dashboard
    return {
        "total_users": 1240,
        "daily_active_users": 156,
        "total_questions": 5400,
        "avg_accuracy": 0.68,
        "most_attempted_companies": [
            {"name": "TCS", "count": 1200},
            {"name": "Accenture", "count": 950},
            {"name": "Capgemini", "count": 800}
        ],
        "question_health": {
            "too_easy": 12,
            "too_hard": 8,
            "well_calibrated": 480
        }
    }

@router.post("/batch-generate")
async def batch_generate_questions(company: str, section: str, count: int = 5):
    generated = []
    pipeline = QualityPipeline()
    
    for _ in range(count):
        try:
            # 1. Generate via Factory
            q = ollama_client.generate_question(company, section)
            q_dict = q.dict()
            
            # 2. Run Comprehensive Quality Pipeline
            report = await pipeline.run(q_dict)
            q_dict["quality_meta"] = report
            
            # 3. Intelligent Routing
            is_approved = report["overall_status"] == "passed"
            
            status = "approved" if is_approved else "pending_review"
            
            # Insert with status
            res = supabase.table("question_banks").insert({
                **q_dict,
                "status": status,
                "quality_audit": report
            }).execute()
                
            generated.append(q_dict)
        except Exception as e:
            print(f"Failed to generate: {e}")
            
    return {"total": count, "generated": len(generated), "data": generated}

@router.get("/review-queue")
async def get_review_queue():
    res = supabase.table("question_banks")\
        .select("*")\
        .eq("status", "pending_review")\
        .execute()
    return res.data

@router.post("/review/{question_id}/approve")
async def approve_question(question_id: str):
    res = supabase.table("question_banks")\
        .update({"status": "approved"})\
        .eq("id", question_id)\
        .execute()
    return {"status": "success"}

@router.post("/review/{question_id}/reject")
async def reject_question(question_id: str):
    res = supabase.table("question_banks")\
        .update({"status": "rejected"})\
        .eq("id", question_id)\
        .execute()
    return {"status": "success"}
