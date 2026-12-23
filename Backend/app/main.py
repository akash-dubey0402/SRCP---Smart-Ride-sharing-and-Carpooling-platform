
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.infrastructure.database import engine, close_db
from app.models.base import Base

# Import models so SQLAlchemy knows about the tables
from app.models.user import User
from app.models.password_reset import PasswordResetToken


@asynccontextmanager
async def lifespan(app: FastAPI):

    # Create database tables if they do not exist
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    yield

    # Close database connection
    await close_db()


app = FastAPI(
    title="SRSCP API",
    description="Smart Ride-Sharing and Carpooling Platform",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routes
app.include_router(
    api_router,
    prefix="/api/v1"
)


@app.get("/")
async def home():
    return {"message": "SRSCP Backend is running"}
