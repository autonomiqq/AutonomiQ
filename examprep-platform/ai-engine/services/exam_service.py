import uuid
import asyncio
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
from schemas.exam_schemas import ExamMode, ResultSummary, QuestionSchema, ExamStatus
from config import get_supabase
from services.pattern_engine import ExamPatternEngine, MockExamGenerator
from logger import logger

class ExamSessionManager:
    def __init__(self):
        # In-memory session store (Swappable with Redis for exact TTL)
        self.sessions: Dict[str, Any] = {}
        self.supabase = get_supabase() # Keeping for backward compatibility with MockExamGenerator if needed
        self.mock_generator = MockExamGenerator(self.supabase)
        
        # Batch insert buffer
        self._answer_buffer: List[tuple] = []
        self._batch_size = 10
        self._buffer_lock = asyncio.Lock()

    async def create_session(self, user_id: str, company_id: str, mode: ExamMode, duration_mins: int, conn, target_section: Optional[str] = None) -> str:
        session_id = str(uuid.uuid4())
        
        # Use Pattern Engine for official mocks
        try:
            pattern = ExamPatternEngine.get_pattern(company_id) 
            mock_exam = await self.mock_generator.generate_full_mock(company_id, target_section)
            
            question_ids = []
            section_indices = {}
            current_idx = 0
            for sec in mock_exam["sections"]:
                section_indices[sec["section_name"]] = {
                    "start": current_idx,
                    "end": current_idx + len(sec["questions"]) - 1
                }
                question_ids.extend(sec["questions"])
                current_idx += len(sec["questions"])

            if target_section and mock_exam["sections"]:
                # Override the entire exam's duration with just this section's duration
                duration_mins = mock_exam["sections"][0]["duration_mins"]
            else:
                duration_mins = pattern.total_duration_mins
        except Exception:
            # Fallback to generic fetch using asyncpg
            records = await conn.fetch(
                "SELECT id FROM question_banks WHERE company_id = $1 LIMIT 20", company_id
            )
            question_ids = [r['id'] for r in records]
            section_indices = {"General": {"start": 0, "end": max(0, len(question_ids)-1)}}

        start_time = datetime.now()
        end_time = start_time + timedelta(minutes=duration_mins)

        session_data = {
            "session_id": session_id,
            "user_id": user_id,
            "company_id": company_id,
            "mode": mode,
            "status": ExamStatus.STARTED,
            "start_time": start_time,
            "end_time": end_time,
            "questions": question_ids,
            "section_indices": section_indices,
            "current_question_index": 0,
            "scores": 0.0,
            "answers": {}
        }
        
        self.sessions[session_id] = session_data
        
        logger.info("EXAM_STARTED", 
                    session_id=session_id, 
                    user_id=user_id, 
                    company=company_id, 
                    question_count=len(question_ids))
        
        return session_id

    async def get_session(self, session_id: str) -> Optional[Dict[str, Any]]:
        return self.sessions.get(session_id)

    async def update_score(self, session_id: str, score_delta: float):
        if session_id in self.sessions:
            self.sessions[session_id]["scores"] += score_delta

    async def save_answer_to_buffer(self, session_id: str, user_id: str, question_id: str, selected_option: str, is_correct: bool, time_spent_ms: int, conn):
        # 1. Update session locally
        if session_id in self.sessions:
            self.sessions[session_id]["answers"][question_id] = {
                "selected_option": selected_option,
                "time_spent_ms": time_spent_ms,
                "is_correct": is_correct
            }
            logger.info("ANSWER_SUBMITTED", 
                        session_id=session_id, 
                        question_id=question_id, 
                        time_spent=time_spent_ms, 
                        is_correct=is_correct)
        
        # 2. Add to buffer for asyncpg executemany
        async with self._buffer_lock:
            self._answer_buffer.append((
                session_id, user_id, question_id, selected_option, is_correct, time_spent_ms, datetime.now()
            ))
            
            if len(self._answer_buffer) >= self._batch_size:
                batch = self._answer_buffer.copy()
                self._answer_buffer.clear()
                # Run flush in background without blocking this request
                asyncio.create_task(self._flush_answers_batch(batch, conn))

    async def _flush_answers_batch(self, batch: List[tuple], conn):
        try:
            await conn.executemany(
                """
                INSERT INTO exam_answers (session_id, user_id, question_id, selected_option, is_correct, time_spent_ms, created_at)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
                """,
                batch
            )
            logger.info(f"Batched insertion of {len(batch)} answers completed.")
        except Exception as e:
            logger.error(f"Failed to bulk insert answers: {e}")

class ScoreCalculator:
    @staticmethod
    def calculate_score(is_correct: bool, difficulty: str, negative_marking: float = 0.25) -> float:
        points = {"Easy": 1.0, "Medium": 2.0, "Hard": 3.0}
        base_points = points.get(difficulty, 1.0)
        
        if is_correct:
            return base_points
        return -negative_marking * base_points
        
    @staticmethod
    async def get_score_via_rpc(conn, is_correct: bool, difficulty: str) -> float:
        # DB RPC implementation alternative for complex logic
        val = await conn.fetchval(
            "SELECT calculate_exam_score_rpc($1, $2)",
            is_correct, difficulty
        )
        return float(val) if val is not None else 0.0

class ResultsGenerator:
    @staticmethod
    async def generate_summary(session: Dict[str, Any]) -> ResultSummary:
        answers = session.get("answers", {})
        total_questions = len(session.get("questions", []))
        correct_answers = sum(1 for a in answers.values() if a.get("is_correct"))
        
        # Determine weak areas (Simplified)
        weak_areas = ["Logical Reasoning"] if correct_answers < total_questions / 2 else []
        
        total_score = session.get("scores", 0.0)
        time_taken_seconds = int((datetime.now() - session["start_time"]).total_seconds())

        logger.info("EXAM_FINISHED",
                    session_id=session.get("session_id"),
                    score=total_score,
                    duration_s=time_taken_seconds)
        
        return ResultSummary(
            total_questions=total_questions,
            correct_answers=correct_answers,
            total_score=session.get("scores", 0.0),
            accuracy=(correct_answers / total_questions) if total_questions > 0 else 0,
            time_taken_seconds=int((datetime.now() - session["start_time"]).total_seconds()),
            weak_areas=weak_areas,
            recommendations=["Practice more Reasoning", "Focus on time management"]
        )
