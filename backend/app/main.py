"""FastAPI application entrypoint."""

import logging
import sys
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db
from app.routers import audit, dashboard, detection, purification, upload

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------

_handler = logging.StreamHandler(sys.stdout)
try:
    _handler.stream.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass  # older Python without reconfigure support

logging.basicConfig(
    level=logging.DEBUG if settings.debug else logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    handlers=[_handler],
)
logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Lifespan (replaces deprecated on_event)
# ---------------------------------------------------------------------------


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Initialize resources on startup."""
    init_db()
    logger.info("[START] %s v%s started", settings.app_name, settings.app_version)
    yield
    logger.info("[STOP] Shutting down.")


# ---------------------------------------------------------------------------
# App factory
# ---------------------------------------------------------------------------

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="AI-powered local platform for detecting, scoring and mitigating dataset poisoning attacks.",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS – allow the Next.js dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Routers
# ---------------------------------------------------------------------------

app.include_router(dashboard.router, prefix="/api", tags=["Dashboard"])
app.include_router(upload.router, prefix="/api", tags=["Upload"])
app.include_router(detection.router, prefix="/api", tags=["Detection"])
app.include_router(purification.router, prefix="/api", tags=["Purification"])
app.include_router(audit.router, prefix="/api", tags=["Audit"])


@app.get("/health", tags=["Health"])
async def health_check() -> dict:
    """Simple health probe."""
    return {"status": "ok", "version": settings.app_version}
