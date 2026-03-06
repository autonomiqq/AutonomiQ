from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum

class ExamMode(str, Enum):
    PRACTICE = "practice"
    MOCK = "mock"
    TIMED = "timed"

class ExamStatus(str, Enum):
    IDLE = "idle"
    STARTED = "started"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    EVALUATED = "evaluated"

class OptionsSchema(BaseModel):
    A: str
    B: str
    C: str
    D: str

class QuestionSchema(BaseModel):
    id: Optional[str] = None
    question: str
    options: Optional[OptionsSchema] = None
    correct_answer: str
    explanation: str
    difficulty: str
    tags: List[str] = []
    company_id: str
    section: str

class ExamStartRequest(BaseModel):
    user_id: str
    company_id: str
    mode: ExamMode = ExamMode.PRACTICE
    section: Optional[str] = None
    duration_mins: int = 60

class AnswerSubmitRequest(BaseModel):
    question_id: str
    selected_option: str
    time_spent_ms: int

class ExamSessionSchema(BaseModel):
    session_id: str
    user_id: str
    company_id: str
    mode: ExamMode
    status: ExamStatus
    start_time: datetime
    end_time: datetime
    questions: List[str] = []
    current_question_index: int = 0
    scores: float = 0.0

class EvaluationResponse(BaseModel):
    is_correct: bool
    correct_answer: str
    explanation: str
    score_delta: float
    feedback: Optional[str] = None

class ResultSummary(BaseModel):
    total_questions: int
    correct_answers: int
    total_score: float
    accuracy: float
    time_taken_seconds: int
    weak_areas: List[str]
    recommendations: List[str]
