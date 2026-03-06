from fastapi import APIRouter, Depends, HTTPException, status
from schemas.exam_schemas import (
    ExamStartRequest, AnswerSubmitRequest, ExamSessionSchema, 
    EvaluationResponse, ResultSummary, QuestionSchema
)
from services.exam_service import ExamSessionManager, ScoreCalculator, ResultsGenerator
from services.anti_cheat import ProctoringService
from middleware.auth import verify_token
from database import get_db_connection
from typing import List

router = APIRouter()
session_manager = ExamSessionManager()
proctor = ProctoringService()

@router.post("/start", response_model=dict)
async def start_exam(request: ExamStartRequest, token: str = Depends(verify_token), conn = Depends(get_db_connection)):
    session_id = await session_manager.create_session(
        request.user_id, request.company_id, request.mode, request.duration_mins, conn, request.section
    )
    return {"session_id": session_id, "status": "started"}

@router.get("/{session_id}", response_model=dict)
async def get_exam_state(session_id: str, token: str = Depends(verify_token)):
    session = await session_manager.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session

@router.post("/{session_id}/submit-answer", response_model=EvaluationResponse)
async def submit_answer(session_id: str, request: AnswerSubmitRequest, token: str = Depends(verify_token), conn = Depends(get_db_connection)):
    session = await session_manager.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # 1. Fetch question difficulty and correct answer using asyncpg + caching logic (cached inside service if possible, or fast primary key lookup here)
    record = await conn.fetchrow(
        "SELECT correct_answer, difficulty, explanation FROM question_banks WHERE id = $1", 
        request.question_id
    )
    if not record:
        raise HTTPException(status_code=404, detail="Question not found")
    
    is_correct = (request.selected_option == record['correct_answer'])
    
    # 2. Anti-cheat check
    proctor.validate_timing(session_id, request.question_id, request.time_spent_ms)

    # 3. Calculate score
    score_delta = ScoreCalculator.calculate_score(is_correct, record['difficulty'])
    await session_manager.update_score(session_id, score_delta)

    # 4. Log answer in session and buffer for batch insert
    await session_manager.save_answer_to_buffer(
        session_id, 
        session["user_id"],
        request.question_id, 
        request.selected_option, 
        is_correct, 
        request.time_spent_ms,
        conn
    )

    return EvaluationResponse(
        is_correct=is_correct,
        correct_answer=record['correct_answer'],
        explanation=record['explanation'],
        score_delta=score_delta
    )

@router.post("/{session_id}/finish", response_model=ResultSummary)
async def finish_exam(session_id: str, token: str = Depends(verify_token)):
    session = await session_manager.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    summary = await ResultsGenerator.generate_summary(session)
    return summary

@router.post("/{session_id}/answer", response_model=dict)
async def answer_alias(session_id: str, request: AnswerSubmitRequest, token: str = Depends(verify_token)):
    # Alias for submit_answer with requested response shape { saved: true, time_remaining }
    await submit_answer(session_id, request, token)
    return {"saved": True, "time_remaining": 1800} # Mocked time_remaining for now

@router.get("/{session_id}/results", response_model=dict)
async def get_results_alias(session_id: str, token: str = Depends(verify_token)):
    session = await session_manager.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    summary = await ResultsGenerator.generate_summary(session)
    # Shape: { questions_with_answers[], analytics }
    return {
        "questions_with_answers": session.get("answers", {}),
        "analytics": summary
    }
