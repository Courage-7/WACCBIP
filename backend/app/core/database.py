from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)


def _build_async_database_url(database_url: str) -> str:
    if not database_url:
        raise RuntimeError("DATABASE_URL is required and must point to Supabase Postgres")
    if database_url.startswith("postgresql://"):
        return database_url.replace("postgresql://", "postgresql+asyncpg://")
    # Reject non-Postgres URLs explicitly
    raise RuntimeError("Only PostgreSQL DATABASE_URL is supported (Supabase Postgres)")


# Create async engine compatible with configured DB
engine = create_async_engine(
    _build_async_database_url(settings.DATABASE_URL or ""),
    echo=settings.DEBUG,
    pool_pre_ping=True,
    pool_recycle=300,
    # Fix for PgBouncer: disable prepared statements cache
    connect_args={
        "statement_cache_size": 0,
        "prepared_statement_cache_size": 0,
    },
)

# Create async session factory
async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

# Create declarative base for models
Base = declarative_base()

# Dependency to get database session
async def get_db():
    async with async_session() as session:
        try:
            yield session
        except Exception as e:
            logger.error(f"Database session error: {e}")
            await session.rollback()
            raise
        finally:
            await session.close()

# Initialize database tables
async def init_db():
    async with engine.begin() as conn:
        # Import all models here to register them with Base
        from app.models import user, dashboard, parasite, vector, grc

        # Create all tables
        await conn.run_sync(Base.metadata.create_all)
        logger.info("Database tables created successfully")

    # Optional: seed basic data in development for quick demos
    if settings.ENVIRONMENT == "development":
        from sqlalchemy import select
        from sqlalchemy.exc import SQLAlchemyError
        from app.models.parasite import ParasiteData
        from app.models.vector import VectorData
        from app.models.user import User
        from passlib.context import CryptContext

        async with async_session() as session:
            try:
                parasite_count = (await session.execute(select(ParasiteData))).first()
                vector_count = (await session.execute(select(VectorData))).first()
                user_count = (await session.execute(select(User))).first()

                if not parasite_count and not vector_count:
                    # Insert a couple of demo rows
                    session.add_all(
                        [
                            ParasiteData(
                                sample_id="P-0001",
                                location="Greater Accra",
                                parasite_type="P. falciparum",
                            ),
                            ParasiteData(
                                sample_id="P-0002",
                                location="Ashanti",
                                parasite_type="P. falciparum",
                            ),
                        ]
                    )
                    session.add_all(
                        [
                            VectorData(
                                sample_id="V-0001",
                                location="Northern",
                                vector_type="An. gambiae",
                                species="An. gambiae",
                                count=25,
                            ),
                            VectorData(
                                sample_id="V-0002",
                                location="Western",
                                vector_type="An. funestus",
                                species="An. funestus",
                                count=18,
                            ),
                        ]
                    )
                    logger.info("Prepared demo parasite/vector data for seeding")

                if not user_count:
                    pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")
                    demo_user = User(
                        email="admin@example.com",
                        username="admin",
                        hashed_password=pwd.hash("password"),
                        is_superuser=True,
                    )
                    session.add(demo_user)
                    logger.info("Prepared demo user admin@example.com / password for seeding")

                await session.commit()
                logger.info("Seeding completed (if required)")
            except SQLAlchemyError as exc:
                await session.rollback()
                logger.warning(f"Seeding skipped due to error: {exc}")