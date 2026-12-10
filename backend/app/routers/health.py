from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.services.execution_client import check_worker_health

router = APIRouter(tags=["health"])


@router.get("/health")
async def health_check(db: Session = Depends(get_db)) -> dict[str, object]:
    db_ok = True
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        db_ok = False

    worker = await check_worker_health()
    overall = "ok" if (db_ok and worker["reachable"]) else "degraded"
    return {
        "status": overall,
        "database_ok": db_ok,
        "worker_reachable": worker["reachable"],
        "docker_available": worker["docker_available"],
    }
