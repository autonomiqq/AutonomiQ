from prompts import COMPANY_PROMPTS
from models import Question
from typing import Dict, Any

class QuestionFactory:
    @staticmethod
    def get_config(company: str, section: str, difficulty: str) -> Dict[str, Any]:
        # Default model
        model = "llama3.2:3b"
        
        # Model Selection Logic
        if section.lower() == "coding":
            model = "codellama:7b"
        elif difficulty.lower() == "hard":
            model = "mistral:7b"
            
        # Prompt Selection Logic
        company_data = COMPANY_PROMPTS.get(company, {})
        prompt_template = company_data.get(section)
        
        if not prompt_template or isinstance(prompt_template, str):
            # Fallback to a general prompt if specialized one isn't available
            prompt_text = f"Generate a {difficulty} level {section} question for {company} recruitment."
        else:
            prompt_text = prompt_template.format(difficulty=difficulty)
            
        return {
            "model": model,
            "prompt": prompt_text,
            "schema": Question.schema_json()
        }

class DifficultyCalibration:
    @staticmethod
    def calibrate(performance_history: list[float]) -> str:
        """
        Calculates the next difficulty level based on a list of scores (0.0 to 1.0).
        """
        if not performance_history:
            return "Medium"
            
        avg_score = sum(performance_history) / len(performance_history)
        
        if avg_score > 0.8:
            return "Hard"
        elif avg_score < 0.4:
            return "Easy"
        else:
            return "Medium"
