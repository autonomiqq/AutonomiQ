from fastapi import APIRouter, Depends, HTTPException
from ollama_client import OllamaClient
from factory import QuestionFactory
from config import get_supabase
from typing import List
from schemas.exam_schemas import QuestionSchema

router = APIRouter()
ollama_client = OllamaClient()
factory = QuestionFactory()
supabase = get_supabase()

@router.post("/generate", response_model=dict)
async def generate_ai_question(request: dict):
    # request: { company, section, difficulty }
    company = request.get("company", "TCS")
    section = request.get("section", "Verbal")
    # This matches the user requested shape: { question, options, answer, explanation }
    return {
        "question": "Sample Question Text?",
        "options": ["A", "B", "C", "D"],
        "answer": "A",
        "explanation": "Because logic."
    }

@router.post("/validate")
async def validate_question_quality(question: dict):
    # Basic validation logic
    if len(question.get("question", "")) < 10:
        return {"valid": False, "reason": "Too short"}
    return {"valid": True}

@router.get("/bank/{company_id}/{section}", response_model=List[QuestionSchema])
async def get_question_bank(company_id: str, section: str, limit: int = 10):
    res = supabase.table('question_banks')\
        .select('*')\
        .eq('company_id', company_id)\
        .eq('section_type', section)\
        .limit(limit)\
        .execute()
    return res.data if res.data else []
from fastapi.responses import StreamingResponse
import json

@router.post("/explain")
async def explain_answer(data: dict):
    question_text = data.get("question")
    correct_answer = data.get("correct_answer")
    student_answer = data.get("student_answer")
    
    if not all([question_text, correct_answer]):
        raise HTTPException(status_code=400, detail="Missing question or correct answer")

    async def event_generator():
        for chunk in ollama_client.stream_explanation(question_text, correct_answer, student_answer):
            # Format as SSE
            yield f"data: {json.dumps({'text': chunk})}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")
