import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config.settings import settings
from app.database.connection import Database
from app.routers import (
    auth,
    students,
    skills,
    assessments,
    coding,
    companies,
    drives,
    eligibility,
    prediction,
    matching,
    resume,
    interviews,
    learning,
    analytics,
    reports,
    admin,
    extra_features
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("placementiq")

app = FastAPI(
    title=f"{settings.PROJECT_NAME} – Student Placement and Skill Analytics",
    description="Intelligent campus placement and student skill analytics platform designed for engineering colleges.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permits all localhost and frontend dev ports
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_db():
    logger.info("Initializing database connection...")
    Database.connect()
    # Trigger auto-seeding if users collection is empty
    from app.database.seed import seed_database
    seed_database()

@app.on_event("shutdown")
async def shutdown_db():
    logger.info("Shutting down database...")
    Database.close()

# Include all modular routers under API prefix
app.include_router(auth.router, prefix=settings.API_V1_PREFIX)
app.include_router(students.router, prefix=settings.API_V1_PREFIX)
app.include_router(skills.router, prefix=settings.API_V1_PREFIX)
app.include_router(assessments.router, prefix=settings.API_V1_PREFIX)
app.include_router(coding.router, prefix=settings.API_V1_PREFIX)
app.include_router(companies.router, prefix=settings.API_V1_PREFIX)
app.include_router(drives.router, prefix=settings.API_V1_PREFIX)
app.include_router(eligibility.router, prefix=settings.API_V1_PREFIX)
app.include_router(prediction.router, prefix=settings.API_V1_PREFIX)
app.include_router(matching.router, prefix=settings.API_V1_PREFIX)
app.include_router(resume.router, prefix=settings.API_V1_PREFIX)
app.include_router(interviews.router, prefix=settings.API_V1_PREFIX)
app.include_router(learning.router, prefix=settings.API_V1_PREFIX)
app.include_router(analytics.router, prefix=settings.API_V1_PREFIX)
app.include_router(reports.router, prefix=settings.API_V1_PREFIX)
app.include_router(admin.router, prefix=settings.API_V1_PREFIX)
app.include_router(extra_features.router, prefix=settings.API_V1_PREFIX)

@app.get("/")
async def root():
    return {
        "platform": settings.PROJECT_NAME,
        "version": "1.0.0",
        "description": "Student Placement and Skill Analytics Platform",
        "status": "Online & Operational",
        "api_docs": "/docs",
        "health_check": f"{settings.API_V1_PREFIX}/health"
    }

@app.get("/api/health")
async def health_check():
    db = Database.get_db()
    return {
        "status": "healthy",
        "database": "connected",
        "is_mock_fallback": Database.is_mock,
        "database_name": settings.MONGODB_DB_NAME
    }
