import requests
import json
import time

BASE_URL = "http://localhost:8000/api/v1"

def test_health():
    print("--- Testing Health ---")
    res = requests.get("http://localhost:8000/health")
    print(f"Health Status: {res.status_code} - {res.json()}")

def test_production_exam_flow():
    print("\n--- Testing Production Exam Flow ---")
    
    # 1. Start Exam
    start_payload = {
        "user_id": "prod_user_001",
        "company_id": "some-uuid-placeholder", # Ideally needs a real company ID from DB
        "mode": "timed",
        "duration_mins": 45
    }
    # Note: verify_token is a placeholder, so no real JWT needed yet
    headers = {"Authorization": "Bearer mock-token"}
    
    res = requests.post(f"{BASE_URL}/exams/start", json=start_payload, headers=headers)
    print(f"Start Exam Response: {res.status_code}")
    if res.status_code != 200:
        print(f"Error: {res.text}")
        return
    
    data = res.json()
    session_id = data.get("session_id")
    print(f"Session ID: {session_id}")

    # 2. Get Exam State
    res = requests.get(f"{BASE_URL}/exams/{session_id}", headers=headers)
    print(f"Get State: {res.status_code}")
    session_state = res.json()
    
    if session_state.get("questions"):
        first_q_id = session_state["questions"][0]
        print(f"First Question ID: {first_q_id}")

        # 3. Submit Answer
        ans_payload = {
            "question_id": first_q_id,
            "selected_option": "A",
            "time_spent_ms": 15000
        }
        res = requests.post(f"{BASE_URL}/exams/{session_id}/submit-answer", json=ans_payload, headers=headers)
        print(f"Submit Answer: {res.status_code} - {res.json()}")

    # 4. Finish Exam
    res = requests.post(f"{BASE_URL}/exams/{session_id}/finish", headers=headers)
    print(f"Finish Exam Summary: {res.status_code} - {res.json()}")

def test_question_bank():
    print("\n--- Testing Question Bank ---")
    res = requests.get(f"{BASE_URL}/questions/bank/some-company/Quant")
    print(f"Bank Fetch: {res.status_code} - Count: {len(res.json()) if res.status_code == 200 else 'Error'}")

if __name__ == "__main__":
    # Wait a moment for server to be fully ready
    time.sleep(2)
    try:
        test_health()
        test_production_exam_flow()
        test_question_bank()
    except Exception as e:
        print(f"Production Test Failed: {e}")
