from enum import Enum
from typing import Dict, Any, Optional
from datetime import datetime, timedelta

class ExamState(str, Enum):
    IDLE = "IDLE"
    STARTED = "STARTED"
    IN_PROGRESS = "IN_PROGRESS"
    SUBMITTED = "SUBMITTED"
    EVALUATED = "EVALUATED"
    COMPLETED = "COMPLETED"

class ExamStateManager:
    def __init__(self):
        # In-memory session store (Replace with Redis for production)
        self.sessions: Dict[str, Dict[str, Any]] = {}

    def start_session(self, user_id: str, exam_id: str, duration_mins: int):
        session_id = f"{user_id}_{exam_id}_{datetime.now().timestamp()}"
        self.sessions[session_id] = {
            "user_id": user_id,
            "exam_id": exam_id,
            "state": ExamState.STARTED,
            "start_time": datetime.now(),
            "end_time": datetime.now() + timedelta(minutes=duration_mins),
            "tab_switches": 0,
            "last_active": datetime.now()
        }
        return session_id

    def transition_to(self, session_id: str, target_state: ExamState):
        if session_id not in self.sessions:
            raise ValueError("Session not found")
        
        current_state = self.sessions[session_id]["state"]
        
        # Simple Validation (Valid transitions)
        valid_transitions = {
            ExamState.STARTED: [ExamState.IN_PROGRESS],
            ExamState.IN_PROGRESS: [ExamState.SUBMITTED],
            ExamState.SUBMITTED: [ExamState.EVALUATED],
            ExamState.EVALUATED: [ExamState.COMPLETED]
        }

        if target_state in valid_transitions.get(current_state, []):
            self.sessions[session_id]["state"] = target_state
            return True
        return False

    def log_tab_switch(self, session_id: str):
        if session_id in self.sessions:
            self.sessions[session_id]["tab_switches"] += 1
            return self.sessions[session_id]["tab_switches"]
        return 0

    def is_expired(self, session_id: str) -> bool:
        if session_id in self.sessions:
            return datetime.now() > self.sessions[session_id]["end_time"]
        return True
