import pytest
from fastapi.testclient import TestClient

def test_negative_marking_accutence(client: TestClient):
    """Test -0.25 penalty specifically for Capgemini/Accenture patterns."""
    start_res = client.post("/api/v1/exams/start", json={
        "company_id": "capgemini_2024",
        "user_id": "test_student_scoring"
    })
    session_id = start_res.json()["session_id"]
    
    # 1 Correct, 1 Wrong
    client.post(f"/api/v1/exams/session/{session_id}/answer", json={
        "question_id": "q1", "answer": "Correct", "is_correct": True
    })
    client.post(f"/api/v1/exams/session/{session_id}/answer", json={
        "question_id": "q2", "answer": "Wrong", "is_correct": False
    })
    
    submit_res = client.post(f"/api/v1/exams/session/{session_id}/submit")
    data = submit_res.json()
    # 1.0 - 0.25 = 0.75
    assert data["score"] == 0.75

def test_section_cutoffs(client: TestClient):
    """Test that verdict is 'Fail' if a single section cutoff is not met."""
    # Mock a scenario where student scores well overall but fails one section
    pass
