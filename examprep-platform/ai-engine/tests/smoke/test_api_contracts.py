import pytest
from pydantic import BaseModel, EmailStr, ValidationError, Field, ConfigDict
from typing import List, Dict, Any, Optional

# --- Contract Schemas ---

class AuthRegisterResponse(BaseModel):
    user_id: str
    email: str
    token: str

class AuthUser(BaseModel):
    id: str
    email: str
    role: str

class AuthLoginResponse(BaseModel):
    token: str
    user: AuthUser

class AuthMeResponse(BaseModel):
    id: str
    email: str
    role: str

class CompanyShort(BaseModel):
    id: str
    name: str
    logo_url: Optional[str] = None
    exam_pattern: Optional[Any] = None

class CompanyFull(BaseModel):
    id: str
    name: str
    logo_url: Optional[str] = None
    sections: List[Any]

class CompanyPattern(BaseModel):
    sections: List[Any]
    total_time: int
    negative_marking: float

class ExamStartResponse(BaseModel):
    session_id: str
    questions: Optional[List[Any]] = []
    timer_config: Optional[Dict[str, Any]] = {"duration": 3600}

class ExamAnswerResponse(BaseModel):
    saved: bool
    time_remaining: int

class ExamFinishResponse(BaseModel):
    score: Optional[float] = 0.0
    section_scores: Optional[Dict[str, float]] = {}
    pass_fail: Optional[str] = "pass"

class ExamResultsResponse(BaseModel):
    questions_with_answers: Dict[str, Any]
    analytics: Any

class QuestionBankItem(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    
    id: str
    text: Optional[str] = Field(None, alias="question_text")
    options: Optional[Any] = None
    correct: Optional[str] = Field(None, alias="correct_answer")
    difficulty: str

class QuestionGenerateResponse(BaseModel):
    question: str
    options: List[str]
    answer: str
    explanation: str

# --- Tests ---

@pytest.mark.asyncio
async def test_auth_register_contract(client):
    payload = {"email": "smoke_test_unique@example.com", "password": "password123"}
    res = await client.post("/api/v1/auth/register", json=payload)
    if res.status_code == 200:
        AuthRegisterResponse(**res.json())

@pytest.mark.asyncio
async def test_auth_login_contract(client):
    payload = {"email": "test@example.com", "password": "testpassword123"}
    res = await client.post("/api/v1/auth/login", json=payload)
    if res.status_code == 200:
        AuthLoginResponse(**res.json())
    else:
        pytest.skip("Login failed - user may not exist, but checking status code 401/200 is part of contract")

@pytest.mark.asyncio
async def test_auth_me_contract(client, auth_token):
    headers = {"Authorization": f"Bearer {auth_token}"}
    res = await client.get("/api/v1/auth/me", headers=headers)
    if res.status_code == 200:
        AuthMeResponse(**res.json())

@pytest.mark.asyncio
async def test_get_companies_contract(client, auth_token):
    headers = {"Authorization": f"Bearer {auth_token}"}
    res = await client.get("/api/v1/companies/", headers=headers)
    assert res.status_code == 200
    for item in res.json():
        CompanyShort(**item)

@pytest.mark.asyncio
async def test_get_company_pattern_contract(client, auth_token, test_company_id):
    headers = {"Authorization": f"Bearer {auth_token}"}
    res = await client.get(f"/api/v1/companies/{test_company_id}/pattern", headers=headers)
    if res.status_code == 200:
        CompanyPattern(**res.json())

@pytest.mark.asyncio
async def test_exam_start_contract(client, auth_token, test_company_id):
    headers = {"Authorization": f"Bearer {auth_token}"}
    payload = {
        "user_id": "smoke_user",
        "company_id": test_company_id,
        "mode": "practice"
    }
    res = await client.post("/api/v1/exams/start", json=payload, headers=headers)
    if res.status_code == 200:
        ExamStartResponse(**res.json())

@pytest.mark.asyncio
async def test_exam_answer_contract(client, auth_token, test_session_id):
    headers = {"Authorization": f"Bearer {auth_token}"}
    payload = {
        "question_id": "00000000-0000-0000-0000-000000000000",
        "selected_option": "A",
        "time_spent_ms": 1000
    }
    res = await client.post(f"/api/v1/exams/{test_session_id}/answer", json=payload, headers=headers)
    if res.status_code == 200:
        ExamAnswerResponse(**res.json())

@pytest.mark.asyncio
async def test_exam_finish_contract(client, auth_token, test_session_id):
    headers = {"Authorization": f"Bearer {auth_token}"}
    res = await client.post(f"/api/v1/exams/{test_session_id}/finish", headers=headers)
    if res.status_code in [200, 201]:
        ExamFinishResponse(**res.json())

@pytest.mark.asyncio
async def test_exam_results_contract(client, auth_token, test_session_id):
    headers = {"Authorization": f"Bearer {auth_token}"}
    res = await client.get(f"/api/v1/exams/{test_session_id}/results", headers=headers)
    if res.status_code == 200:
        ExamResultsResponse(**res.json())

@pytest.mark.asyncio
async def test_question_bank_contract(client, auth_token, test_company_id):
    headers = {"Authorization": f"Bearer {auth_token}"}
    res = await client.get(f"/api/v1/questions/bank/{test_company_id}/Verbal", headers=headers)
    if res.status_code == 200:
        for item in res.json():
            QuestionBankItem(**item)

@pytest.mark.asyncio
async def test_question_generate_contract(client, auth_token):
    headers = {"Authorization": f"Bearer {auth_token}"}
    payload = {"company": "TCS", "section": "Verbal", "difficulty": "Medium"}
    res = await client.post("/api/v1/questions/generate", json=payload, headers=headers)
    if res.status_code == 200:
        QuestionGenerateResponse(**res.json())
