from typing import Optional
import os
from supabase import create_client, Client
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    SUPABASE_URL: str
    SUPABASE_SERVICE_ROLE_KEY: str
    DATABASE_URL: str = "postgresql://postgres:postgres@db:5432/postgres" # Default for local dev if not set
    OLLAMA_URL: str = "http://ollama:11434"
    REDIS_URL: str = "redis://redis:6379"
    ENVIRONMENT: str = "development"

    class Config:
        env_file = ".env"

settings = Settings()

def get_supabase() -> Client:
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)
