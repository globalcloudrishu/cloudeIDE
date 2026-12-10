import asyncio
import os
import shutil
import tempfile
import time
from dataclasses import dataclass
from pathlib import Path

MAX_OUTPUT_BYTES = 65_536

LANGUAGE_SPECS = {
    "python": {
        "image": os.getenv("CODEFORGE_IMAGE_PYTHON", "python:3.12-slim"),
        "filename": "main.py",
        "compiled": False,
        "run_cmd": ["python3", "-I", "/workspace/main.py"],
        "pids_limit": 32,
    },
    "c": {
        "image": os.getenv("CODEFORGE_IMAGE_C", "codeforge-c:latest"),
        "filename": "main.c",
        "compiled": True,
        "compile_cmd": [
            "gcc",
            "-O2",
            "-Wall",
            "-Wextra",
            "/workspace/main.c",
            "-o",
            "/workspace/app",
        ],
        "run_cmd": ["/workspace/app"],
        "pids_limit": 32,
    },
    "cpp": {
        "image": os.getenv("CODEFORGE_IMAGE_CPP", "codeforge-cpp:latest"),
        "filename": "main.cpp",
        "compiled": True,
        "compile_cmd": [
            "g++",
            "-O2",
            "-std=c++20",
            "-Wall",
            "-Wextra",
            "/workspace/main.cpp",
            "-o",
            "/workspace/app",
        ],
        "run_cmd": ["/workspace/app"],
        "pids_limit": 32,
    },
    "java": {
        "image": os.getenv("CODEFORGE_IMAGE_JAVA", "codeforge-java:latest"),
        "filename": "Main.java",
        "compiled": True,
        "compile_cmd": ["javac", "-d", "/workspace", "/workspace/Main.java"],
        "run_cmd": ["java", "-Xmx128m", "-cp", "/workspace", "Main"],
        "pids_limit": 128,
    },
    "javascript": {
        "image": os.getenv("CODEFORGE_IMAGE_JS", "codeforge-node:latest"),
        "filename": "main.js",
        "compiled": False,
        "run_cmd": ["node", "/workspace/main.js"],
        "pids_limit": 64,
    },
}


@dataclass
class SandboxResult:
    status: str
    stdout: str
    stderr: str
    exit_code: int | None
    execution_time_ms: int


def build_docker_command(
    *,
    container_name: str,
    image: str,
    workspace_dir: str,
    memory_limit_mb: int,
    pids_limit: int,
    inner_command: list[str],
) -> list[str]:
    """Build hardened docker run flags with strict isolation and zero host privileges."""
    return [
        "docker",
        "run",
        "--rm",
        "--init",
        "--name",
        container_name,
        "--interactive",
        "--network=none",
        "--user=65534:65534",
        "--cap-drop=ALL",
        "--security-opt=no-new-privileges:true",
        "--read-only",
        "--cpus=0.5",
        f"--memory={memory_limit_mb}m",
        f"--memory-swap={memory_limit_mb}m",
        f"--pids-limit={pids_limit}",
        "--tmpfs=/tmp:rw,noexec,nosuid,size=32m",
        "-v",
        f"{workspace_dir}:/workspace:rw",
        "--workdir=/workspace",
        image,
        *inner_command,
    ]


def _decode_bounded(raw: bytes) -> str:
    if len(raw) > MAX_OUTPUT_BYTES:
        return (
            raw[:MAX_OUTPUT_BYTES].decode("utf-8", errors="replace")
            + "\n[Output truncated at 64 KiB]"
        )
    return raw.decode("utf-8", errors="replace")


async def _run_container_cmd(
    *,
    cmd: list[str],
    container_name: str,
    stdin_bytes: bytes,
    timeout_seconds: int,
) -> tuple[int | None, str, str, bool]:
    proc = await asyncio.create_subprocess_exec(
        *cmd,
        stdin=asyncio.subprocess.PIPE,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    timed_out = False
    try:
        stdout_b, stderr_b = await asyncio.wait_for(
            proc.communicate(input=stdin_bytes),
            timeout=float(timeout_seconds),
        )
        return (
            proc.returncode,
            _decode_bounded(stdout_b),
            _decode_bounded(stderr_b),
            False,
        )
    except asyncio.TimeoutError:
        timed_out = True
        try:
            proc.kill()
        except ProcessLookupError:
            pass
        # Force-remove the running container on timeout
        rm_proc = await asyncio.create_subprocess_exec(
            "docker",
            "rm",
            "-f",
            container_name,
            stdout=asyncio.subprocess.DEVNULL,
            stderr=asyncio.subprocess.DEVNULL,
        )
        await rm_proc.wait()
        return None, "", f"Execution timed out after {timeout_seconds}s.", timed_out


async def check_docker_daemon() -> bool:
    try:
        proc = await asyncio.create_subprocess_exec(
            "docker",
            "info",
            "--format",
            "{{.ServerVersion}}",
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        await asyncio.wait_for(proc.communicate(), timeout=2.5)
        return proc.returncode == 0
    except Exception:
        return False


async def execute_in_sandbox(
    *,
    execution_id: str,
    language: str,
    source_code: str,
    stdin: str,
    timeout_seconds: int = 5,
    memory_limit_mb: int = 128,
) -> SandboxResult:
    spec = LANGUAGE_SPECS.get(language)
    if not spec:
        return SandboxResult(
            status="failed",
            stdout="",
            stderr=f"Unsupported language: {language}",
            exit_code=1,
            execution_time_ms=0,
        )

    workspace_root = os.getenv("CODEFORGE_WORKSPACE_ROOT")
    if workspace_root:
        os.makedirs(workspace_root, exist_ok=True)
    workspace_dir = tempfile.mkdtemp(prefix=f"cf_{execution_id}_", dir=workspace_root)
    # Make workspace writable by non-root container UID 65534
    os.chmod(workspace_dir, 0o777)
    started = time.perf_counter()

    try:
        src_path = Path(workspace_dir) / str(spec["filename"])
        src_path.write_text(source_code, encoding="utf-8")

        if spec["compiled"]:
            compile_name = f"cf-compile-{execution_id}"
            compile_cmd = build_docker_command(
                container_name=compile_name,
                image=str(spec["image"]),
                workspace_dir=workspace_dir,
                memory_limit_mb=max(memory_limit_mb, 256),
                pids_limit=int(spec["pids_limit"]),
                inner_command=list(spec["compile_cmd"]),
            )
            c_code, c_out, c_err, c_timeout = await _run_container_cmd(
                cmd=compile_cmd,
                container_name=compile_name,
                stdin_bytes=b"",
                timeout_seconds=max(timeout_seconds, 8),
            )
            elapsed = int((time.perf_counter() - started) * 1000)
            if c_timeout:
                return SandboxResult(
                    status="timeout",
                    stdout=c_out,
                    stderr=c_err,
                    exit_code=None,
                    execution_time_ms=elapsed,
                )
            if c_code != 0:
                return SandboxResult(
                    status="compile_error",
                    stdout=c_out,
                    stderr=c_err or "Compilation failed.",
                    exit_code=c_code,
                    execution_time_ms=elapsed,
                )

        run_name = f"cf-run-{execution_id}"
        run_cmd = build_docker_command(
            container_name=run_name,
            image=str(spec["image"]),
            workspace_dir=workspace_dir,
            memory_limit_mb=memory_limit_mb,
            pids_limit=int(spec["pids_limit"]),
            inner_command=list(spec["run_cmd"]),
        )
        r_code, r_out, r_err, r_timeout = await _run_container_cmd(
            cmd=run_cmd,
            container_name=run_name,
            stdin_bytes=stdin.encode("utf-8"),
            timeout_seconds=timeout_seconds,
        )
        elapsed = int((time.perf_counter() - started) * 1000)

        if r_timeout:
            return SandboxResult(
                status="timeout",
                stdout=r_out,
                stderr=r_err,
                exit_code=None,
                execution_time_ms=elapsed,
            )

        return SandboxResult(
            status="completed" if r_code == 0 else "failed",
            stdout=r_out,
            stderr=r_err,
            exit_code=r_code,
            execution_time_ms=elapsed,
        )
    finally:
        shutil.rmtree(workspace_dir, ignore_errors=True)
