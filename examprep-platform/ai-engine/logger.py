import logging
import sys
import structlog
from pythonjsonlogger import jsonlogger

def setup_logger():
    # 1. Provide ContextVars for request-scoped variables (like request_id)
    # structlog.contextvars.clear_contextvars()
    
    # 2. Configure structlog to output dicts to standard logging
    structlog.configure(
        processors=[
            structlog.contextvars.merge_contextvars,
            structlog.stdlib.add_logger_name,
            structlog.stdlib.add_log_level,
            structlog.stdlib.PositionalArgumentsFormatter(),
            structlog.processors.TimeStamper(fmt="iso"),
            structlog.processors.StackInfoRenderer(),
            structlog.processors.format_exc_info,
            structlog.stdlib.ProcessorFormatter.wrap_for_formatter,
        ],
        logger_factory=structlog.stdlib.LoggerFactory(),
        wrapper_class=structlog.stdlib.BoundLogger,
        cache_logger_on_first_use=True,
    )

    # 3. Configure standard logging to use json format for Docker accumulation
    formatter = structlog.stdlib.ProcessorFormatter(
        processor=structlog.processors.JSONRenderer(),
    )

    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(formatter)
    
    # Remove default uvicorn handlers to avoid double logging
    root_logger = logging.getLogger()
    root_logger.handlers.clear()
    root_logger.addHandler(handler)
    root_logger.setLevel(logging.INFO)

    # Silence noisy libs
    logging.getLogger("uvicorn.access").setLevel(logging.WARNING)

    return structlog.get_logger()

# Export root logger instance
logger = setup_logger()
