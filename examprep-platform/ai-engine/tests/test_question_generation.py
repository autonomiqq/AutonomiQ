import pytest
from unittest.mock import patch, MagicMock
from ollama_client import OllamaClient

def test_question_generation_reliability():
    """Test that OllamaClient correctly parses and cleans AI output."""
    client = OllamaClient(base_url="http://mock-ollama")
    
    # Mocking the internal _call_ollama method
    mock_response = {
        "question": "What is the capital of France?",
        "options": ["Paris", "London", "Berlin"],
        "correct_answer": "Paris",
        "explanation": "Paris is the capital."
    }
    
    with patch.object(client, '_call_ollama', return_value=mock_response):
        q = client.generate_question("TCS", "Verbal")
        assert q.question == "What is the capital of France?"
        assert q.correct_answer == "Paris"
        assert q.company == "TCS"

def test_evaluation_logic():
    """Test that AI correctly evaluates a student answer."""
    client = OllamaClient(base_url="http://mock-ollama")
    mock_eval = {
        "is_correct": True,
        "score": 1.0,
        "feedback": "Perfect answer."
    }
    
    with patch.object(client, '_call_ollama', return_value=mock_eval):
        eval_res = client.validate_answer(MagicMock(), "Paris")
        assert eval_res.is_correct == True
        assert eval_res.score == 1.0
