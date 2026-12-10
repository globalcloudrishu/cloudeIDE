from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.db.base import Base
from app.db.session import SessionLocal, engine
from app.models import LanguageConfig
from app.routers import admin, auth, executions, health, projects, snippets, users

DEFAULT_LANGUAGES = [
    ("python", "Python", "3.12-slim", "python:3.12-slim", 5, 128),
    ("c", "C", "GCC 13", "codeforge-c:latest", 5, 128),
    ("cpp", "C++", "G++ 13 (C++20)", "codeforge-cpp:latest", 5, 128),
    ("java", "Java", "OpenJDK 21", "codeforge-java:latest", 8, 256),
    ("javascript", "JavaScript", "Node 20", "codeforge-node:latest", 5, 128),
]


def seed_default_languages() -> None:
    db = SessionLocal()
    try:
        for lang_id, name, version, image, timeout_sec, mem_mb in DEFAULT_LANGUAGES:
            if not db.query(LanguageConfig).filter(LanguageConfig.id == lang_id).first():
                db.add(
                    LanguageConfig(
                        id=lang_id,
                        name=name,
                        version=version,
                        docker_image=image,
                        enabled=True,
                        timeout_seconds=timeout_sec,
                        memory_limit_mb=mem_mb,
                    )
                )
        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_default_languages()
    yield


settings = get_settings()
is_production = settings.ENVIRONMENT.lower() == "production"

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    lifespan=lifespan,
    docs_url=None if is_production else "/docs",
    redoc_url=None if is_production else "/redoc",
    openapi_url=None if is_production else "/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

prefix = settings.API_V1_PREFIX
app.include_router(auth.router, prefix=prefix)
app.include_router(users.router, prefix=prefix)
app.include_router(projects.router, prefix=prefix)
app.include_router(snippets.router, prefix=prefix)
app.include_router(executions.router, prefix=prefix)
app.include_router(admin.router, prefix=prefix)
app.include_router(health.router, prefix=prefix)
