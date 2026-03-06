from ollama_client import OllamaClient
from factory import QuestionFactory
from typing import Optional, Dict, Any
import logging

class AIService:
    def __init__(self):
        self.ollama = OllamaClient()
        self.factory = QuestionFactory()

    async def generate_exam_question(self, company: str, section: str, difficulty: str = "Medium") -> Dict[str, Any]:
        """Orchestrates question generation via Ollama and factory."""
        try:
            # Note: Current OllamaClient.generate_question is sync, we wrap or use async in future
            question = self.ollama.generate_question(company, section, difficulty)
            return question
        except Exception as e:
            logging.error(f"AI Generation failed: {e}")
            raise Exception("Failed to generate AI question")

    def validate_content(self, content: str) -> bool:
        """Heuristic validation of AI content."""
        if not content or len(content) < 20:
            return False
        return True
