import asyncio
import json
import logging
import argparse
import sys
import os
from datetime import datetime

# Add parent directory to path to import app modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database import db
from ollama_client import OllamaClient
from factory import QuestionFactory, DifficultyCalibration

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

async def pregenerate_questions(company: str, section: str, count: int, model: str = "mistral:7b"):
    """
    Nightly cron job to pre-generate high-quality questions.
    Stores them in Supabase directly via asyncpg to maintain a fresh pool.
    """
    logger.info(f"Starting pre-generation of {count} questions for {company} - {section} using {model}")
    client = OllamaClient()
    
    await db.init_pool()
    
    questions_generated = 0
    async with db.get_connection() as conn:
        for i in range(count):
            try:
                # We use generate_question but we can override the model in the config if needed,
                # or just use the _call_ollama method directly.
                config = QuestionFactory.get_config(company, section, "Medium")
                
                # Force mistral:7b for higher quality offline generation
                raw_json = client._call_ollama(model, config["prompt"], config["schema"])
                raw_json["company"] = company
                raw_json["section"] = section
                raw_json["difficulty"] = "Medium"
                
                await conn.execute(
                    """
                    INSERT INTO question_banks (company_id, section, question_text, options, correct_answer, explanation, difficulty, created_at)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                    """,
                    company, section, 
                    raw_json.get("question"), 
                    json.dumps(raw_json.get("options", [])),
                    raw_json.get("correct_answer"), 
                    raw_json.get("explanation"), 
                    "Medium",
                    datetime.now()
                )
                questions_generated += 1
                logger.info(f"Progress: [{questions_generated}/{count}] generated and stored.")
                
            except Exception as e:
                logger.error(f"Failed to generate question: {e}")
                
    await db.close_pool()
    logger.info(f"Pre-generation complete. Successfully stored {questions_generated} questions.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Prefetch AI questions nightly")
    parser.add_argument("--company", type=str, required=True, help="Company name (e.g., TCS)")
    parser.add_argument("--section", type=str, required=True, help="Section name (e.g., Quantitative Aptitude)")
    parser.add_argument("--count", type=int, default=50, help="Number of questions to generate")
    
    args = parser.parse_args()
    
    asyncio.run(pregenerate_questions(args.company, args.section, args.count))
