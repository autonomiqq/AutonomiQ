import requests
import json
import time
from typing import Dict, Any, List
from models import Question, Evaluation
from factory import QuestionFactory, DifficultyCalibration
from logger import logger

class OllamaClient:
    def __init__(self, base_url="http://ollama:11434"):
        self.base_url = base_url
        self.generate_url = f"{base_url}/api/generate"
        self.embeddings_url = f"{base_url}/api/embeddings"
        self.chat_url = f"{base_url}/api/chat"

    def _call_ollama(self, model: str, prompt: str, schema: str = None) -> Dict[str, Any]:
        payload = {
            "model": model,
            "prompt": prompt,
            "stream": False,
            "format": "json"
        }
        
        system_msg = "You are a recruitment examiner. You must return valid JSON only."
        if schema:
            system_msg += f" The JSON must strictly follow this schema: {schema}"
        
        payload["system"] = system_msg

        max_retries = 3
        for attempt in range(max_retries):
            try:
                response = requests.post(self.generate_url, json=payload, timeout=90)
                response.raise_for_status()
                return json.loads(response.json()["response"])
            except (requests.exceptions.RequestException, json.JSONDecodeError, KeyError) as e:
                if attempt == max_retries - 1:
                    raise Exception(f"Ollama call failed: {e}")
                time.sleep(2 ** attempt)

    def generate_question(self, company: str, section: str, performance_history: List[float] = None) -> Question:
        # 1. Calibrate difficulty
        difficulty = DifficultyCalibration.calibrate(performance_history or [])
        
        # 2. Get factory config
        config = QuestionFactory.get_config(company, section, difficulty)
        
        # 3. Request from Ollama
        raw_json = self._call_ollama(config["model"], config["prompt"], config["schema"])
        
        # 4. Final fix-ups and validation
        raw_json["company"] = company
        raw_json["section"] = section
        raw_json["difficulty"] = difficulty
        
        logger.info("AI_GENERATION", 
                    company=company, 
                    section=section, 
                    model=config["model"],
                    success=True)
                    
        return Question(**raw_json)

    def validate_answer(self, question: Question, student_answer: str) -> Evaluation:
        prompt = (
            f"Question: {question.question}\n"
            f"Correct Answer: {question.correct_answer}\n"
            f"Student Answer: {student_answer}\n"
            "Evaluate if the student answer is correct. Return JSON matching Evaluation schema."
        )
        raw_json = self._call_ollama("mistral:7b", prompt, Evaluation.schema_json())
        return Evaluation(**raw_json)

    def stream_explanation(self, question_text: str, correct_answer: str, student_answer: str):
        prompt = (
            f"You are a specialized exam tutor. Explain this question and its solution clearly.\n"
            f"Question: {question_text}\n"
            f"The correct answer is: {correct_answer}\n"
            f"The student answered: {student_answer}\n\n"
            "Provide a step-by-step logic explanation. Be encouraging but precise."
        )
        payload = {
            "model": "llama3.2:3b",
            "prompt": prompt,
            "stream": True
        }
        
        response = requests.post(self.generate_url, json=payload, stream=True, timeout=90)
        response.raise_for_status()
        
        for line in response.iter_lines():
            if line:
                chunk = json.loads(line)
                if "response" in chunk:
                    yield chunk["response"]
                if chunk.get("done"):
                    break

    def chat(self, prompt: str, model: str = "llama3.2:3b") -> str:
        payload = {
            "model": model,
            "messages": [{"role": "user", "content": prompt}],
            "stream": False,
            "format": "json"
        }
        try:
            response = requests.post(self.chat_url, json=payload, timeout=90)
            response.raise_for_status()
            return response.json()["message"]["content"]
        except Exception as e:
            raise Exception(f"Chat failed: {e}")

    def get_embeddings(self, text: str, model: str = "nomic-embed-text") -> List[float]:
        payload = {
            "model": model,
            "prompt": text
        }
        try:
            response = requests.post(self.embeddings_url, json=payload, timeout=90)
            response.raise_for_status()
            return response.json()["embedding"]
        except Exception as e:
            # Fallback for local dev if embedding model missing
            print(f"Embedding failed: {e}")
            return [0.0] * 768

if __name__ == "__main__":
    # Local Test
    client = OllamaClient(base_url="http://localhost:11434")
    # try:
    #     q = client.generate_question("TCS", "Quantitative Aptitude")
    #     print(f"Generated: {q.question}")
    # except Exception as e:
    #     print(f"Error: {e}")
