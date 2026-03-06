import time
import uuid
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, Request
from fastapi.responses import Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from prometheus_client import Histogram, generate_latest
import structlog

from routers import exams, questions, analytics, companies, admin, auth, logs, debug
from database import db
from logger import logger
import uvicorn

REQUEST_DURATION = Histogram(
    'request_duration_seconds',
    'HTTP request duration in seconds',
    ['method', 'endpoint']
)
from services.cache_service import redis_client

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Initialize the database connection pool
    await db.init_pool()
    yield
    # Shutdown: Close the database connection pool
    await db.close_pool()
    await redis_client.close()

def create_app() -> FastAPI:
    app = FastAPI(
        title="ExamPrep Production API",
        version="2.0.0",
        description="Unified AI & Exam Engine",
        lifespan=lifespan
    )

    # Global Middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    # GZip compression for responses > 1KB
    app.add_middleware(GZipMiddleware, minimum_size=1000)

    @app.middleware("http")
    async def add_metrics_and_log_slow_requests(request: Request, call_next):
        structlog.contextvars.clear_contextvars()
        request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
        structlog.contextvars.bind_contextvars(
            request_id=request_id,
            method=request.method,
            endpoint=request.url.path,
        )

        start_time = time.time()
        
        try:
            response = await call_next(request)
        except Exception as e:
            logger.error("Unhandled exception processing request", exc_info=e, error=str(e))
            raise
        
        process_time = time.time() - start_time
        
        # Record Prometheus metric
        REQUEST_DURATION.labels(method=request.method, endpoint=request.url.path).observe(process_time)
        
        # Build duration dict for logging
        duration_ms = int(process_time * 1000)
        
        # Log slow requests (> 200ms)
        if process_time > 0.2:
            logger.warning("Slow request detected", duration_ms=duration_ms)
            
        # Log EVERY request
        logger.info("Request completed", duration_ms=duration_ms, status_code=response.status_code)

        # Add Server-Timing header
        response.headers["X-Process-Time"] = str(process_time)
        return response

    # Routes
    app.include_router(auth.router, prefix="/api/v1/auth", tags=["Auth"])
    app.include_router(exams.router, prefix="/api/v1/exams", tags=["Exams"])
    app.include_router(questions.router, prefix="/api/v1/questions", tags=["Questions"])
    app.include_router(analytics.router, prefix="/api/v1/analytics", tags=["Analytics"])
    app.include_router(companies.router, prefix="/api/v1/companies", tags=["Companies"])
    app.include_router(admin.router, prefix="/api/v1/admin", tags=["Admin"])
    app.include_router(logs.router, prefix="/api/v1/logs", tags=["Logs"])
    app.include_router(debug.router, prefix="/api/v1/debug", tags=["Debug"])

    @app.get("/metrics/perf", tags=["Metrics"])
    async def metrics():
        return Response(generate_latest(), media_type="text/plain")

    @app.get("/health")
    async def health():
        import redis
        import requests
        from config import settings, get_supabase
        
        health_status = {
            "status": "healthy",
            "version": "2.0.0",
            "dependencies": {}
        }
        
        # 1. Supabase Check
        try:
            supabase = get_supabase()
            supabase.table("companies").select("id").limit(1).execute()
            health_status["dependencies"]["supabase"] = "connected"
        except Exception as e:
            health_status["dependencies"]["supabase"] = f"error: {str(e)}"
            health_status["status"] = "unhealthy"

        # 2. Redis Check
        try:
            r = redis.from_url(settings.REDIS_URL, socket_connect_timeout=1)
            if r.ping():
                health_status["dependencies"]["redis"] = "connected"
            else:
                health_status["dependencies"]["redis"] = "failed"
                health_status["status"] = "unhealthy"
        except Exception as e:
            health_status["dependencies"]["redis"] = f"error: {str(e)}"
            health_status["status"] = "unhealthy"

        # 3. Ollama Check
        try:
            resp = requests.get(f"{settings.OLLAMA_URL}/api/tags", timeout=2)
            if resp.status_code == 200:
                models = resp.json().get("models", [])
                health_status["dependencies"]["ollama"] = {
                    "status": "connected",
                    "models_count": len(models)
                }
            else:
                health_status["dependencies"]["ollama"] = "unreachable"
                health_status["status"] = "unhealthy"
        except Exception as e:
            health_status["dependencies"]["ollama"] = f"error: {str(e)}"
            health_status["status"] = "unhealthy"

        return health_status

    return app

app = create_app()

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
