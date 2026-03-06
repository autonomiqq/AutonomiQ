import re
from typing import Dict, Any, List
from models import Question

class AIQualityCheckService:
    @staticmethod
    def validate_question(question: Dict[str, Any]) -> Dict[str, Any]:
        """
        Runs automated quality checks on an AI-generated question.
        """
        errors = []
        warnings = []
        score = 1.0

        # 1. Grammar & Length Check
        text = question.get("question", "")
        if len(text) < 20:
            errors.append("Question text is too short.")
            score -= 0.3
        
        # 2. MCQ Structure Check
        options = question.get("options", [])
        correct_answer = question.get("correct_answer", "")
        
        if len(options) < 2:
            errors.append("MCQ must have at least 2 options.")
            score -= 0.5
        
        if correct_answer not in options:
            errors.append(f"Correct answer '{correct_answer}' not found in options.")
            score -= 0.4

        # 3. Difficulty Appropriateness (Heuristic)
        difficulty = question.get("difficulty", "Medium")
        # Simple check: Hard questions should usually be longer or more complex
        if difficulty == "Hard" and len(text) < 50:
            warnings.append("Hard question seems too brief.")
            score -= 0.1

        # 4. JSON Schema Validation
        try:
            Question(**question)
        except Exception as e:
            errors.append(f"Schema validation failed: {str(e)}")
            score = 0.0

        return {
            "is_valid": len(errors) == 0,
            "errors": errors,
            "warnings": warnings,
            "confidence_score": max(0.0, score),
            "auto_approve": score > 0.85 and len(errors) == 0
        }

    @staticmethod
    def batch_validate(questions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        return [AIQualityCheckService.validate_question(q) for q in questions]
