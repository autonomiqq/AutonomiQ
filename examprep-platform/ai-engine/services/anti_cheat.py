from datetime import datetime
from typing import List, Dict, Any
import logging

class ProctoringService:
    def __init__(self):
        self.suspicious_flags: Dict[str, List[Dict[str, Any]]] = {}

    def track_tab_switches(self, session_id: str, count: int):
        """Logs tab switches and flags if too many."""
        if count > 3:
            self.flag_suspicious_activity(session_id, f"High tab switch count: {count}")
        return count

    def validate_timing(self, session_id: str, question_id: str, time_spent_ms: int, limit_ms: int = 120000):
        """Checks if student spent unusually little time on a question."""
        if time_spent_ms < 2000: # 2 seconds
            self.flag_suspicious_activity(session_id, f"Unusually fast answer on {question_id}: {time_spent_ms}ms")
        return time_spent_ms <= limit_ms

    def flag_suspicious_activity(self, session_id: str, reason: str):
        """Records a suspicious event for the session."""
        if session_id not in self.suspicious_flags:
            self.suspicious_flags[session_id] = []
        
        event = {
            "timestamp": datetime.now().isoformat(),
            "reason": reason
        }
        self.suspicious_flags[session_id].append(event)
        logging.warning(f"FLAGGED SESSION {session_id}: {reason}")

    def get_flags(self, session_id: str) -> List[Dict[str, Any]]:
        return self.suspicious_flags.get(session_id, [])
