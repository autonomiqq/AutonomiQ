import pytest
from fastapi.testclient import TestClient

def test_tab_switch_detection(client: TestClient):
    """Test that a tab-switch event increments warning count and flags session."""
    start_res = client.post("/api/v1/exams/start", json={
        "company_id": "tcs_2024",
        "user_id": "cheater_1"
    })
    session_id = start_res.json()["session_id"]
    
    # Send visibility hidden event
    client.post(f"/api/v1/exams/session/{session_id}/event", json={
        "type": "visibilitychange",
        "state": "hidden",
        "timestamp": 123456789
    })
    
    # Check session status
    status_res = client.get(f"/api/v1/exams/session/{session_id}/status")
    assert status_res.json()["warnings"] == 1
    assert status_res.json()["flagged"] == True

def test_auto_termination_on_max_warnings(client: TestClient):
    """Test that session auto-submits after 3 tab switches."""
    start_res = client.post("/api/v1/exams/start", json={
        "company_id": "tcs_2024",
        "user_id": "cheater_extreme"
    })
    session_id = start_res.json()["session_id"]
    
    for _ in range(3):
        client.post(f"/api/v1/exams/session/{session_id}/event", json={
            "type": "visibilitychange",
            "state": "hidden"
        })
    
    # Fourth switch should fail or show terminated
    status_res = client.get(f"/api/v1/exams/session/{session_id}/status")
    assert status_res.json()["status"] == "terminated"
