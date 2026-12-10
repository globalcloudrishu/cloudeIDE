from fastapi.testclient import TestClient

from worker.app import app as worker_app
from worker.executor import build_docker_command


def test_docker_command_hardening_flags():
    cmd = build_docker_command(
        container_name="cf-run-test01",
        image="python:3.12-slim",
        workspace_dir="/tmp/cf_test01",
        memory_limit_mb=128,
        pids_limit=32,
        inner_command=["python3", "-I", "/workspace/main.py"],
    )

    assert "--network=none" in cmd
    assert "--user=65534:65534" in cmd
    assert "--cap-drop=ALL" in cmd
    assert "--security-opt=no-new-privileges:true" in cmd
    assert "--read-only" in cmd
    assert "--memory=128m" in cmd
    assert "--memory-swap=128m" in cmd
    assert "--pids-limit=32" in cmd
    assert "--cpus=0.5" in cmd
    assert "--privileged" not in cmd
    assert not any("docker.sock" in arg for arg in cmd)


def test_worker_rejects_missing_or_invalid_secret():
    client = TestClient(worker_app)
    res_missing = client.post(
        "/execute",
        json={
            "execution_id": "exec_1234",
            "language": "python",
            "source_code": "print(1)",
        },
    )
    assert res_missing.status_code == 401

    res_wrong = client.post(
        "/execute",
        headers={"X-CodeForge-Worker-Secret": "wrong-secret"},
        json={
            "execution_id": "exec_1234",
            "language": "python",
            "source_code": "print(1)",
        },
    )
    assert res_wrong.status_code == 401
