from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Execution, LanguageConfig, User
from app.schemas import AdminLanguageConfigSchema, AdminStatsOut, UserOut
from app.services.deps import require_admin

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/stats", response_model=AdminStatsOut)
def get_admin_stats(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> AdminStatsOut:
    total_users = db.query(func.count(User.id)).scalar() or 0
    since = datetime.now(timezone.utc) - timedelta(days=7)
    active_users = (
        db.query(func.count(func.distinct(Execution.user_id)))
        .filter(Execution.created_at >= since, Execution.user_id.isnot(None))
        .scalar()
        or 0
    )
    total_execs = db.query(func.count(Execution.id)).scalar() or 0
    success_execs = (
        db.query(func.count(Execution.id))
        .filter(Execution.status == "completed")
        .scalar()
        or 0
    )
    failed_execs = total_execs - success_execs

    return AdminStatsOut(
        totalUsers=total_users,
        activeUsers=active_users,
        totalExecutions=total_execs,
        successfulExecutions=success_execs,
        failedExecutions=failed_execs,
        systemAvailability=100.0,
        workerQueueDepth=0,
    )


@router.get("/users", response_model=list[UserOut])
def list_users(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[UserOut]:
    users = db.query(User).order_by(User.created_at.desc()).limit(100).all()
    return [
        UserOut(
            id=u.id,
            name=u.name,
            email=u.email,
            role=u.role,
            createdAt=u.created_at,
        )
        for u in users
    ]


@router.get("/languages", response_model=list[AdminLanguageConfigSchema])
def list_languages(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[AdminLanguageConfigSchema]:
    rows = db.query(LanguageConfig).all()
    return [
        AdminLanguageConfigSchema(
            id=r.id,  # type: ignore[arg-type]
            name=r.name,
            version=r.version,
            dockerImage=r.docker_image,
            enabled=r.enabled,
            timeoutSeconds=r.timeout_seconds,
            memoryLimitMb=r.memory_limit_mb,
        )
        for r in rows
    ]


@router.post("/languages", response_model=AdminLanguageConfigSchema)
def upsert_language(
    payload: AdminLanguageConfigSchema,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> AdminLanguageConfigSchema:
    row = db.query(LanguageConfig).filter(LanguageConfig.id == payload.id).first()
    if not row:
        row = LanguageConfig(id=payload.id)
        db.add(row)

    row.name = payload.name
    row.version = payload.version
    row.docker_image = payload.dockerImage
    row.enabled = payload.enabled
    row.timeout_seconds = payload.timeoutSeconds
    row.memory_limit_mb = payload.memoryLimitMb
    db.commit()
    db.refresh(row)

    return AdminLanguageConfigSchema(
        id=row.id,  # type: ignore[arg-type]
        name=row.name,
        version=row.version,
        dockerImage=row.docker_image,
        enabled=row.enabled,
        timeoutSeconds=row.timeout_seconds,
        memoryLimitMb=row.memory_limit_mb,
    )
