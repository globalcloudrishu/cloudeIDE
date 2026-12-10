import asyncio
import hmac
import os
from typing import Literal

from fastapi import FastAPI, Header, HTTPException, status
from pydantic import BaseModel, Field

from worker.executor import check_docker_daemon, execute_in_sandbox

MAX_CONCURRENT_EXECUTIONS = int(os.getenv("CODEFORGE_WORKER_CONCURRENCY", "4"))
WORKER_SHARED_SECRET = os.getenv("WORKER_SHARED_SECRET", "change-me-worker-secret")

execution_semaphore = asyncio.Semaphore(MAX_CONCURRENT_EXECUTIONS)

app = FastAPI(title="CodeForge Execution Worker", version="1.0.0")


class WorkerExecuteRequest(BaseModel):
    execution_id: str = Field(min_length=4, max_length=64)
    language: Literal["python", "c", "cpp", "java", "javascript"]
    source_code: str = Field(min_length=1, max_length=65_536)
    stdin: str = Field(default="", max_length=16_384)
    timeout_seconds: int = Field(default=5, ge=1, le=30)
    memory_limit_mb: int = Field(default=128, ge=32, le=1024)


@app.get("/health")
async def worker_health() -> dict[str, object]:
    docker_ok = await check_docker_daemon()
    return {
        "status": "ok" if docker_ok else "degraded",
        "docker_available": docker_ok,
        "max_concurrency": MAX_CONCURRENT_EXECUTIONS,
    }


@app.post("/execute")
async def worker_execute(
    payload: WorkerExecuteRequest,
    x_codeforge_worker_secret: str | None = Header(default=None),
) -> dict[str, object]:
    if not x_codeforge_worker_secret or not hmac.compare_digest(
        x_codeforge_worker_secret, WORKER_SHARED_SECRET
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid worker authentication token.",
        )

    if not await check_docker_daemon():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Docker execution daemon is not running on worker node.",
        )

    async with execution_semaphore:
        result = await execute_in_sandbox(
            execution_id=payload.execution_id,
            language=payload.language,
            source_code=payload.source_code,
            stdin=payload.stdin,
            timeout_seconds=payload.timeout_seconds,
            memory_limit_mb=payload.memory_limit_mb,
        )
        return {
            "status": result.status,
            "stdout": result.stdout,
            "stderr": result.stderr,
            "exit_code": result.exit_code,
            "execution_time_ms": result.execution_time_ms,
        }
