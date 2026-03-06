import pytest
import asyncio
from httpx import AsyncClient, ASGITransport
from main import app
from config import settings
import os
import json

# Set test environment
os.environ["ENVIRONMENT"] = "test"

@pytest.fixture(scope="session")
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as ac:
        yield ac

@pytest.fixture(scope="session")
async def auth_token(client):
    # Register a test user
    test_user = {
        "email": "test@example.com",
        "password": "testpassword123"
    }
    # Try login first in case user exists
    login_res = await client.post("/api/v1/auth/login", json=test_user)
    if login_res.status_code == 200:
        return login_res.json()["token"]
    
    # Otherwise register
    reg_res = await client.post("/api/v1/auth/register", json=test_user)
    if reg_res.status_code == 200:
        return reg_res.json()["token"]
    
    print(f"Auth failed: {reg_res.status_code} - {reg_res.text}")
    return "mock_token_for_dev_mode"

@pytest.fixture(scope="session")
async def test_company_id(client, auth_token):
    headers = {"Authorization": f"Bearer {auth_token}"}
    res = await client.get("/api/v1/companies", headers=headers)
    if res.status_code != 200:
        print(f"Fetch companies failed: {res.status_code} - {res.text}")
        return "00000000-0000-0000-0000-000000000000"
    
    companies = res.json()
    if companies and isinstance(companies, list) and len(companies) > 0:
        return companies[0].get("id", "00000000-0000-0000-0000-000000000000")
    return "00000000-0000-0000-0000-000000000000"

@pytest.fixture(scope="session")
async def test_session_id(client, auth_token, test_company_id):
    headers = {"Authorization": f"Bearer {auth_token}"}
    payload = {
        "user_id": "test_user_id",
        "company_id": test_company_id,
        "mode": "practice",
        "duration_mins": 60
    }
    res = await client.post("/api/v1/exams/start", json=payload, headers=headers)
    if res.status_code == 200:
        return res.json().get("session_id", "test_session_id")
    
    print(f"Exam start failed: {res.status_code} - {res.text}")
    return "test_session_id"
