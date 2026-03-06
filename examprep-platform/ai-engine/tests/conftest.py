import pytest
from unittest.mock import MagicMock
from fastapi.testclient import TestClient
from main import create_app

@pytest.fixture
def app():
    return create_app()

@pytest.fixture
def client(app):
    return TestClient(app)

@pytest.fixture
def mock_supabase():
    mock = MagicMock()
    # Mock specific table responses
    mock.table.return_value.select.return_value.execute.return_value.data = []
    mock.table.return_value.insert.return_value.execute.return_value.data = []
    return mock

@pytest.fixture
def mock_ollama():
    mock = MagicMock()
    mock.generate_question.return_value = MagicMock(
        question="What is 2+2?",
        options=["3", "4", "5"],
        correct_answer="4",
        dict=lambda: {"question": "What is 2+2?", "options": ["3", "4", "5"], "correct_answer": "4"}
    )
    return mock
