# CODEFORGE

**Write. Run. Build. Repeat.**

CodeForge is a cloud-based online compiler and developer workspace featuring a Monaco-powered IDE, FastAPI + PostgreSQL backend, isolated Docker execution worker, Puppet configuration automation, and Nagios monitoring.

## Project Structure

```text
frontend/   Next.js (App Router, TypeScript, Tailwind CSS, Monaco Editor, Recharts)
backend/    FastAPI REST API, SQLAlchemy 2.0, Alembic migrations, isolated Docker worker
infra/      Puppet manifests & EPP templates, Nagios Core/NRPE checks, Docker Compose
```

## Quick Start (Local Development)

### 1. Frontend (`frontend/`)

```bash
cd frontend
npm install
npm run dev
```

Runs at `http://localhost:3000`.

### 2. Backend API & Execution Worker (`backend/`)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .\.venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env

# Build hardened sandbox container images (requires running Docker daemon)
bash worker/build_images.sh

# Start isolated execution worker (port 8001)
uvicorn worker.app:app --host 127.0.0.1 --port 8001

# Start FastAPI API server (port 8000)
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Run backend tests:

```bash
pytest -v
```

## Sandbox Isolation Model

All submitted code executes inside ephemeral Docker containers launched by the separated `worker` service (`backend/worker/executor.py`):

- Non-root UID/GID (`65534:65534`)
- `--network=none` (no outbound/inbound network access)
- `--cap-drop=ALL` and `--security-opt=no-new-privileges:true`
- `--read-only` root filesystem with bounded `--tmpfs`
- Explicit `--cpus`, `--memory`, `--memory-swap`, and `--pids-limit`
- Wall-clock execution timeouts with forced `docker rm -f` cleanup
- Docker socket is never mounted inside user execution containers

## Three-Node AWS EC2 Deployment (`infra/`)

- **INSTANCE 1 (`master`)**: Puppet Server (`infra/puppet/manifests/site.pp`)
- **INSTANCE 2 (`client1`)**: Next.js, FastAPI, PostgreSQL, Docker Execution Worker, Apache Reverse Proxy (`codeforge::app_node`)
- **INSTANCE 3 (`client2`)**: Nagios Core + Nagios Plugins + NRPE checks (`codeforge::monitoring_node`, `infra/nagios/`)
