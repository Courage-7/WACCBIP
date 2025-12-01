from fastapi import FastAPI
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.router import api_router
from app.core.database import init_db
import asyncio

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="FastAPI backend for Ghana Sample Watch Dashboard",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Add the CORS middleware right after creating the app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # or 5173, depending on your frontend port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# # Configure CORS for React frontend
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=settings.ALLOWED_ORIGINS,
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# Include API routes
app.include_router(api_router, prefix="/api/v1")

@app.get("/")
async def root():
    return {"message": "Ghana Sample Watch API", "version": settings.VERSION}

@app.get("/health")
async def health_check():
    return {"status": "healthy"} 

# Helpful redirects for versioned docs
@app.get("/api/v1/docs", include_in_schema=False)
async def docs_redirect():
    return RedirectResponse(url="/docs")

@app.get("/api/v1/redoc", include_in_schema=False)
async def redoc_redirect():
    return RedirectResponse(url="/redoc")

# Convenience redirect from /api/v1 -> /docs
@app.get("/api/v1", include_in_schema=False)
async def api_v1_root_redirect():
    return RedirectResponse(url="/docs")


@app.on_event("startup")
async def on_startup() -> None:
    # Initialize DB schema on startup for local/dev
    try:
        await init_db()
    except Exception as exc:
        # Avoid crashing in prod if migrations are handled externally
        import logging
        logging.getLogger(__name__).warning(f"Database init skipped/failed: {exc}")