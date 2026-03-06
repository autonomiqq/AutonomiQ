from services.exam_service import ExamSessionManager
from services.pattern_engine import ExamPatternEngine, CutoffCalculator, MockExamGenerator
import asyncio
import json
from unittest.mock import MagicMock, AsyncMock

async def verify_patterns():
    # Helper for Supabase mocking
    class MockTable:
        def select(self, *args, **kwargs): return self
        def eq(self, *args, **kwargs): return self
        def limit(self, *args, **kwargs): return self
        async def execute(self):
            mock_res = MagicMock()
            mock_res.data = [{"id": f"q_{i}"} for i in range(30)]
            return mock_res

    mock_supabase = MagicMock()
    mock_supabase.table.return_value = MockTable()

    manager = ExamSessionManager()
    manager.supabase = mock_supabase
    manager.mock_generator = MockExamGenerator(mock_supabase)
    
    print("--- Verifying TCS NQT Pattern ---")
    session_id = await manager.create_session("test_user", "TCS", "mock", 180)
    # Patch get_session to return from memory
    session = manager.sessions[session_id]
    
    print(f"Session ID: {session_id}")
    print(f"Total Questions: {len(session['questions'])}")
    print(f"Sections Found: {list(session['section_indices'].keys())}")
    
    # Verify section limits (TCS logic)
    verbal_idx = session['section_indices']['Verbal Ability']
    print(f"Verbal Ability Indices: {verbal_idx}")

    # Verify Cutoff logic
    pattern = ExamPatternEngine.get_pattern("TCS")
    mock_scores = {
        "Verbal Ability": 15,
        "Logical Reasoning": 20,
        "Quantitative Aptitude": 12,
        "Programming Logic": 5,
        "Coding": 1
    }
    
    result = CutoffCalculator.calculate_status(pattern, mock_scores)
    print("\n--- Cutoff Result ---")
    print(json.dumps(result, indent=2))

if __name__ == "__main__":
    asyncio.run(verify_patterns())
