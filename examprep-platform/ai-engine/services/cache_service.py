import functools
import json
import logging
import redis.asyncio as redis
from typing import Any, Optional, Callable
from config import settings

logger = logging.getLogger(__name__)

# Initialize single async redis connection pool
redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True)

class CacheService:
    # TTLs in seconds
    TTL_EXAM_PATTERN = 24 * 60 * 60  # 24 hours
    TTL_QUESTION_BANK = 60 * 60      # 1 hour
    TTL_LEADERBOARD = 60             # 60 seconds
    TTL_ANALYTICS = 5 * 60           # 5 minutes

    @staticmethod
    async def get(key: str) -> Optional[Any]:
        try:
            val = await redis_client.get(key)
            if val:
                return json.loads(val)
        except Exception as e:
            logger.error(f"Redis GET error for {key}: {e}")
        return None

    @staticmethod
    async def set(key: str, value: Any, ttl: int):
        try:
            await redis_client.setex(key, ttl, json.dumps(value))
        except Exception as e:
            logger.error(f"Redis SET error for {key}: {e}")

    @classmethod
    async def cache_exam_pattern(cls, company_id: str, pattern_data: dict):
        cache_key = f"pattern:company:{company_id}"
        await cls.set(cache_key, pattern_data, cls.TTL_EXAM_PATTERN)

    @classmethod
    async def get_exam_pattern(cls, company_id: str) -> Optional[dict]:
        cache_key = f"pattern:company:{company_id}"
        return await cls.get(cache_key)

    @classmethod
    async def cache_question_bank(cls, company_id: str, section: str, bank_data: list):
        cache_key = f"qbank:{company_id}:{section}"
        await cls.set(cache_key, bank_data, cls.TTL_QUESTION_BANK)

    @classmethod
    async def get_question_bank(cls, company_id: str, section: str) -> Optional[list]:
        cache_key = f"qbank:{company_id}:{section}"
        return await cls.get(cache_key)

    @classmethod
    async def cache_leaderboard(cls, company_id: str, top_20: list):
        cache_key = f"leaderboard:{company_id}:top20"
        await cls.set(cache_key, top_20, cls.TTL_LEADERBOARD)

    @classmethod
    async def get_leaderboard(cls, company_id: str) -> Optional[list]:
        cache_key = f"leaderboard:{company_id}:top20"
        return await cls.get(cache_key)

    @classmethod
    async def cache_analytics(cls, student_id: str, analytics_data: dict):
        cache_key = f"analytics:{student_id}"
        await cls.set(cache_key, analytics_data, cls.TTL_ANALYTICS)

    @classmethod
    async def get_analytics(cls, student_id: str) -> Optional[dict]:
        cache_key = f"analytics:{student_id}"
        return await cls.get(cache_key)

# In-memory LRU Cache helper for deterministic simple Python functions
def lru_cache_wrapper(maxsize=128):
    def decorator(func: Callable):
        @functools.lru_cache(maxsize=maxsize)
        def wrapper(*args, **kwargs):
            return func(*args, **kwargs)
        return wrapper
    return decorator
