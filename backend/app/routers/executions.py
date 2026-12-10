from fastapi import APIRouter, Depends, HTTPException, status
import httpx
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Execution, LanguageConfig, Project, User, gen_id
from app.schemas import ExecutionCreateRequest, ExecutionOut
from app.services.deps import get_current_user, get_optional_user
from app.services.execution_client import run_in_worker

router = APIRouter(prefix="/executions", tags=["executions"])


def _to_execution_out(
    rec: Execution, project_name: str | None = None
) -> ExecutionOut:
    return ExecutionOut(
        id=rec.id,
        userId=rec.user_id or "anonymous",
        projectId=rec.project_id,
        projectName=project_name or (rec.project.name if rec.project else None),
        language=rec.language,
        sourceCode=rec.source_code,
        stdin=rec.stdin,
        status=rec.status,
        stdout=rec.stdout,
        stderr=rec.stderr,
        exitCode=rec.exit_code,
        executionTimeMs=rec.execution_time,
        createdAt=rec.created_at,
    )


@router.post("", response_model=ExecutionOut, status_code=status.HTTP_201_CREATED)
async def execute_code(
    payload: ExecutionCreateRequest,
    current_user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> ExecutionOut:
    lang_cfg = (
        db.query(LanguageConfig)
        .filter(LanguageConfig.id == payload.language)
        .first()
    )
    if lang_cfg and not lang_cfg.enabled:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Language '{payload.language}' is currently disabled by administrator.",
        )

    timeout_sec = lang_cfg.timeout_seconds if lang_cfg else 5
    memory_mb = lang_cfg.memory_limit_mb if lang_cfg else 128

    project: Project | None = None
    if payload.project_id and current_user:
        project = (
            db.query(Project)
            .filter(
                Project.id == payload.project_id,
                Project.user_id == current_user.id,
            )
            .first()
        )

    exec_id = gen_id("exec")
    try:
        worker_res = await run_in_worker(
            execution_id=exec_id,
            language=payload.language,
            source_code=payload.source_code,
            stdin=payload.stdin,
            timeout_seconds=timeout_sec,
            memory_limit_mb=memory_mb,
        )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Compiler execution worker is unavailable.",
        ) from exc

    record = Execution(
        id=exec_id,
        user_id=current_user.id if current_user else None,
        project_id=project.id if project else None,
        language=payload.language,
        source_code=payload.source_code,
        stdin=payload.stdin,
        status=worker_res.status,
        stdout=worker_res.stdout,
        stderr=worker_res.stderr,
        exit_code=worker_res.exit_code,
        execution_time=worker_res.execution_time_ms,
    )
    db.add(record)
    if project:
        project.execution_count += 1
    db.commit()
    db.refresh(record)

    return _to_execution_out(record, project_name=project.name if project else None)


@router.get("", response_model=list[ExecutionOut])
def list_executions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[ExecutionOut]:
    rows = (
        db.query(Execution)
        .filter(Execution.user_id == current_user.id)
        .order_by(Execution.created_at.desc())
        .limit(100)
        .all()
    )
    return [_to_execution_out(r) for r in rows]


@router.get("/{execution_id}", response_model=ExecutionOut)
def get_execution(
    execution_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ExecutionOut:
    rec = (
        db.query(Execution)
        .filter(
            Execution.id == execution_id,
            Execution.user_id == current_user.id,
        )
        .first()
    )
    if not rec:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Execution not found."
        )
    return _to_execution_out(rec)
