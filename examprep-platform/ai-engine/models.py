from pydantic import BaseModel, Field
from typing import Dict, List, Optional

class Options(BaseModel):
    A: str
    B: str
    C: str
    D: str

class Question(BaseModel):
    question: str = Field(description="The actual question text")
    options: Optional[Options] = Field(None, description="Multiple choice options A-D")
    correct_answer: str = Field(description="The correct option key (A, B, C, D) or the exact answer for coding/text")
    explanation: str = Field(description="Step-by-step logic for the correct answer")
    difficulty: str = Field(description="Easy, Medium, or Hard")
    tags: List[str] = Field(default_factory=list, description="Relevant topics like 'Time-Speed-Distance', 'Pointers', etc.")
    company: str = Field(description="The company this question is tailored for")
    section: str = Field(description="The exam section (e.g., 'Verbal', 'Quant', 'Coding')")

class Evaluation(BaseModel):
    is_correct: bool
    feedback: str
    score: float = Field(0.0, ge=0.0, le=1.0)
