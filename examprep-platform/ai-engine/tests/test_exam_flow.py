import pytest
from fastapi.testclient import TestClient

def test_start_exam(client: TestClient):
    """Test initiating an exam session."""
    response = client.post("/api/v1/exams/start", json={
        "company_id": "tcs_2024",
        "user_id": "test_student_1"
    })
    assert response.status_code == 200
    data = response.json()
    assert "session_id" in data
    assert "sections" in data
    assert data["company"] == "TCS"

def test_answer_question(client: TestClient):
    """Test submitting an answer for a question."""
    # First start a session
    start_res = client.post("/api/v1/exams/start", json={
        "company_id": "tcs_2024",
        "user_id": "test_student_1"
    })
    session_id = start_res.json()["session_id"]
    
    # Submit an answer
    response = client.post(f"/api/v1/exams/session/{session_id}/answer", json={
        "question_id": "q123",
        "answer": "Option A",
        "time_taken": 15
    })
    assert response.status_code == 200
    assert response.json()["status"] == "recorded"

def test_submit_exam(client: TestClient):
    """Test full exam submission and results triggers."""
    start_res = client.post("/api/v1/exams/start", json={
        "company_id": "tcs_2024",
        "user_id": "test_student_1"
    })
    session_id = start_res.json()["session_id"]
    
    response = client.post(f"/api/v1/exams/session/{session_id}/submit")
    assert response.status_code == 200
    data = response.json()
    assert "score" in data
    assert "results_id" in data
    assert "verdict" in data
