from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List, Optional
from pydantic import Field


class Settings(BaseSettings):
    # Project settings
    PROJECT_NAME: str = "WACCBIP Dashboard API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"

    # CORS settings
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:8080",
        "https://lovable.dev",
    ]

    # Supabase settings (hardcoded for local run)
    SUPABASE_URL: Optional[str] = "https://xraaoagxbactbqenpvib.supabase.co"
    SUPABASE_KEY: Optional[str] = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhyYWFvYWd4YmFjdGJxZW5wdmliIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA2Njc2NTgsImV4cCI6MjA2NjI0MzY1OH0.VC_TRVXD8_ir-Waajv0f8KJR-TbOZO667VZ_OOEe75w"
    SUPABASE_SERVICE_KEY: Optional[str] = None

    # Database settings (Supabase Postgres ONLY)
    # Hardcoded for local run; env will override if present
    DATABASE_URL: str = Field(
        default="postgresql://postgres.xraaoagxbactbqenpvib:WACCBIP%40123@aws-0-eu-west-2.pooler.supabase.com:5432/postgres",
        min_length=1,
        description="Supabase Postgres connection string",
    )

    # Auth settings
    SECRET_KEY: str = Field("dev-secret", description="JWT signing secret")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # Environment
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    # pydantic-settings v2 config
    model_config = SettingsConfigDict(
        case_sensitive=True,
        env_ignore_empty=True,
    )


settings = Settings()