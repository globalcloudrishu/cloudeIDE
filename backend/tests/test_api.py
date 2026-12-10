import os
from unittest.mock import AsyncMock, patch

import pytest
from fastapi.testclient import TestClient

os.environ["DATABASE_URL"] = "sqlite:///./test_codeforge.db"
os.environ["JWT_SECRET_KEY"] = "test-jwt-secret-key-at-least-32-chars"

from app.main import app, seed_default_languages  # noqa: E402
from app.db.base import Base  # noqa: E402
from app.db.session import engine  # noqa: E402
from app.services.execution_client import WorkerResult  # noqa: E402


@pytest.fixture(autouse=True)
def reset_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    seed_default_languages()
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def test_auth_and_rbac_flow(client: TestClient):
    # First registered user becomes admin
    r1 = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Admin User",
            "email": "admin@codeforge.dev",
            "password": "Password123!",
        },
    )
    assert r1.status_code == 201
    admin_data = r1.json()
    assert admin_data["user"]["role"] == "admin"
    admin_token = admin_data["access_token"]

    # Second registered user becomes regular user
    r2 = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Standard User",
            "email": "user@codeforge.dev",
            "password": "Password123!",
        },
    )
    assert r2.status_code == 201
    user_data = r2.json()
    assert user_data["user"]["role"] == "user"
    user_token = user_data["access_token"]

    # Protected endpoints reject unauthenticated callers
    assert client.get("/api/v1/projects").status_code == 401
    assert client.get("/api/v1/admin/stats").status_code == 401

    # Standard user cannot access admin endpoints
    assert (
        client.get(
            "/api/v1/admin/stats",
            headers={"Authorization": f"Bearer {user_token}"},
        ).status_code
        == 403
    )

    # Admin user can access admin endpoints
    stats_res = client.get(
        "/api/v1/admin/stats",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert stats_res.status_code == 200
    assert stats_res.json()["totalUsers"] == 2


def test_projects_and_snippets_isolation(client: TestClient):
    r1 = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Owner",
            "email": "owner@codeforge.dev",
            "password": "Password123!",
        },
    )
    owner_token = r1.json()["access_token"]

    r2 = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Other",
            "email": "other@codeforge.dev",
            "password": "Password123!",
        },
    )
    other_token = r2.json()["access_token"]

    create_res = client.post(
        "/api/v1/projects",
        headers={"Authorization": f"Bearer {owner_token}"},
        json={
            "name": "private-algo",
            "language": "python",
            "files": [{"filename": "main.py", "sourceCode": "print(42)"}],
        },
    )
    assert create_res.status_code == 201
    project_id = create_res.json()["id"]

    # Other user cannot read or delete owner's project
    assert (
        client.get(
            f"/api/v1/projects/{project_id}",
            headers={"Authorization": f"Bearer {other_token}"},
        ).status_code
        == 404
    )
    assert (
        client.delete(
            f"/api/v1/projects/{project_id}",
            headers={"Authorization": f"Bearer {other_token}"},
        ).status_code
        == 404
    )


def test_execution_persists_worker_output(client: TestClient):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Runner",
            "email": "runner@codeforge.dev",
            "password": "Password123!",
        },
    )
    token = reg.json()["access_token"]

    mocked = WorkerResult(
        status="completed",
        stdout="hello sandbox\n",
        stderr="",
        exit_code=0,
        execution_time_ms=34,
    )
    with patch(
        "app.routers.executions.run_in_worker", new=AsyncMock(return_value=mocked)
    ):
        res = client.post(
            "/api/v1/executions",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "language": "python",
                "source_code": "print('hello sandbox')",
                "stdin": "",
            },
        )
    assert res.status_code == 201
    body = res.json()
    assert body["status"] == "completed"
    assert body["stdout"] == "hello sandbox\n"
    assert body["exitCode"] == 0

    hist = client.get(
        "/api/v1/executions",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert hist.status_code == 200
    assert len(hist.json()) == 1
