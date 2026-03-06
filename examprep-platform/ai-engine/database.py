import asyncpg
import logging
from typing import Optional
from contextlib import asynccontextmanager
from config import settings

logger = logging.getLogger(__name__)

class DatabasePool:
    def __init__(self):
        self._pool: Optional[asyncpg.Pool] = None

    async def init_pool(self):
        try:
            self._pool = await asyncpg.create_pool(
                dsn=settings.DATABASE_URL,
                min_size=10,
                max_size=20,
                command_timeout=60,
            )
            logger.info("asyncpg connection pool established.")
        except Exception as e:
            logger.error(f"Failed to create asyncpg pool: {e}")
            raise

    async def close_pool(self):
        if self._pool:
            await self._pool.close()
            logger.info("asyncpg connection pool closed.")

    @asynccontextmanager
    async def get_connection(self):
        if not self._pool:
            raise Exception("Database pool is not initialized")
        async with self._pool.acquire() as connection:
            yield connection

db = DatabasePool()

async def get_db_connection():
    async with db.get_connection() as conn:
        yield conn
