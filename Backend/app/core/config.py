
import os
from pathlib import Path
from dotenv import load_dotenv

# Locate Backend/.env
env_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(env_path)


# Database Configuration
DATABASE_URL = os.getenv("DATABASE_URL")


# JWT Configuration
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")

ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30")
)


# Email / SMTP Configuration
SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))

SMTP_USERNAME = os.getenv("SMTP_USERNAME")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")


# Frontend Configuration
FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:5173"
)


# Validation
if not DATABASE_URL:
    raise ValueError("DATABASE_URL is missing")

if not JWT_SECRET_KEY:
    raise ValueError("JWT_SECRET_KEY is missing")

if not SMTP_USERNAME:
    raise ValueError("SMTP_USERNAME is missing")

if not SMTP_PASSWORD:
    raise ValueError("SMTP_PASSWORD is missing")


class Settings:
    """Application settings exposed as an object for service imports."""

    DATABASE_URL: str = DATABASE_URL
    JWT_SECRET_KEY: str = JWT_SECRET_KEY
    JWT_ALGORITHM: str = JWT_ALGORITHM
    ACCESS_TOKEN_EXPIRE_MINUTES: int = ACCESS_TOKEN_EXPIRE_MINUTES
    SMTP_HOST: str = SMTP_HOST
    SMTP_PORT: int = SMTP_PORT
    SMTP_USERNAME: str = SMTP_USERNAME
    SMTP_PASSWORD: str = SMTP_PASSWORD
    FRONTEND_URL: str = FRONTEND_URL


settings = Settings()
