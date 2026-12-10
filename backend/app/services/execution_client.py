from dataclasses import dataclass

import httpx

from app.core.config import get_settings


@dataclass
class WorkerResult:
    status: str
    stdout: str
    stderr: str
    exit_code: int | None
    execution_time_ms: int


async def check_worker_health() -> dict[str, bool | str]:
    settings = get_settings()
    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            resp = await client.get(f"{settings.WORKER_URL}/health")
            if resp.status_code == 200:
                data = resp.json()
                return {
                    "reachable": True,
                    "docker_available": bool(data.get("docker_available", False)),
                }
    except httpx.HTTPError:
        pass
    return {"reachable": False, "docker_available": False}


async def run_in_worker(
    *,
    execution_id: str,
    language: str,
    source_code: str,
    stdin: str,
    timeout_seconds: int,
    memory_limit_mb: int,
) -> WorkerResult:
    settings = get_settings()
    headers = {"X-CodeForge-Worker-Secret": settings.WORKER_SHARED_SECRET}
    payload = {
        "execution_id": execution_id,
        "language": language,
        "source_code": source_code,
        "stdin": stdin,
        "timeout_seconds": timeout_seconds,
        "memory_limit_mb": memory_limit_mb,
    }
    async with httpx.AsyncClient(
        timeout=settings.WORKER_REQUEST_TIMEOUT_SECONDS
    ) as client:
        resp = await client.post(
            f"{settings.WORKER_URL}/execute",
            json=payload,
            headers=headers,
        )
        resp.raise_for_status()
        data = resp.json()
        return WorkerResult(
            status=data["status"],
            stdout=data.get("stdout", ""),
            stderr=data.get("stderr", ""),
            exit_code=data.get("exit_code"),
            execution_time_ms=int(data.get("execution_time_ms", 0)),
        )
