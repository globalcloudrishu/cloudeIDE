# CODEFORGE — AWS EC2 Production Deployment Guide

## 1. Infrastructure Topology (us-east-1)

| Node | Instance ID | Type | OS | Public IP | Private IP | Role |
|---|---|---|---|---|---|---|
| **MASTER** | `i-0c61952f7a49cfd43` | `t3.micro` | Ubuntu 26.04.1 LTS (`resolute`) | `184.196.103.144` | `172.31.32.109` | Puppet Server |
| **CLIENT1** | `i-0dc88df94e88c399b` | `t3.micro` | Ubuntu 26.04.1 LTS (`resolute`) | `3.214.28.84` | `172.31.32.89` | App Server (Apache + Docker Compose + Sandbox Workers) |
| **CLIENT2** | `i-05a74f6d6e1b02061` | `t3.micro` | Ubuntu 26.04.1 LTS (`resolute`) | `54.198.125.67` | `172.31.45.253` | Nagios4 Monitoring Server |

### Ubuntu 26.04 (`resolute`) Puppet Compatibility Note
Official Puppet Labs (`https://apt.puppet.com/puppet8-release-resolute.deb`) returns HTTP 404 and does not yet publish packages for Ubuntu 26.04 (`resolute`). Ubuntu 26.04's native `resolute/universe` repository ships compatible `puppetserver` and `puppet-agent` packages alongside `docker.io` and `nagios4`, which this deployment uses cleanly without forcing unsupported third-party APT repositories.

---

## 2. AWS Security Group Requirements

Configure strict least-privilege rules in AWS EC2 Security Groups:

- **MASTER (`172.31.32.109`)**:
  - `22/tcp` (SSH): Administrator IP only
  - `8140/tcp` (Puppet Master): Private VPC CIDR / `172.31.32.89/32` and `172.31.45.253/32` ONLY
- **CLIENT1 (`172.31.32.89`)**:
  - `22/tcp` (SSH): Administrator IP only
  - `80/tcp` (HTTP): `0.0.0.0/0`
  - `443/tcp` (HTTPS): `0.0.0.0/0` (when TLS/domain is enabled)
  - `5666/tcp` (NRPE): `172.31.45.253/32` (CLIENT2 private IP) ONLY
  - Ports `3000`, `5432`, `8000`, `8001` MUST NOT be exposed in the Security Group.
- **CLIENT2 (`172.31.45.253`)**:
  - `22/tcp` (SSH): Administrator IP only
  - `80/tcp` (Nagios Web UI): Administrator IP (or VPN) with Apache authentication enforced

---

## 3. Environment Variables (`.env`)

Copy `.env.example` to `/opt/codeforge/.env` (`chmod 600 /opt/codeforge/.env`) on **CLIENT1** and set strong secrets:

- `ENVIRONMENT=production` (disables `/docs`, `/redoc`, `/openapi.json` on FastAPI)
- `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `DATABASE_URL`
- `JWT_SECRET_KEY` (64-char random hex)
- `WORKER_SHARED_SECRET` (32-char random hex shared strictly between `backend` and `worker`)
- `NEXT_PUBLIC_API_URL=/api/v1` (baked into frontend at build time so browser calls route through Apache)
- `CORS_ORIGINS=["http://3.214.28.84"]` (add your HTTPS domain when enabled)

---

## 4. Database Initialization & Migrations

Migrations run automatically on container startup via `alembic upgrade head` in `Dockerfile.backend`.
To run or verify migrations manually:

```bash
cd /opt/codeforge
docker compose exec backend alembic current
docker compose exec backend alembic upgrade head
```

---

## 5. Step-by-Step Deployment

### A. Swap Setup (`t3.micro` 908 MB RAM stability)
Run on all 3 nodes (`master`, `client1`, `client2`):
```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### B. MASTER (Puppet Server)
```bash
sudo apt-get update
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y puppetserver puppet-agent
# Tune JVM heap for t3.micro (908MB RAM + 2G swap)
sudo sed -i 's/-Xms2g -Xmx2g/-Xms256m -Xmx384m/g' /etc/default/puppetserver
sudo cp -r /tmp/codeforge-repo/infra/puppet/manifests/site.pp /etc/puppet/code/environments/production/manifests/
sudo cp -r /tmp/codeforge-repo/infra/puppet/modules/codeforge /etc/puppet/code/environments/production/modules/
sudo systemctl enable --now puppetserver
```

### C. CLIENT1 (App Node)
1. Clone repository to `/opt/codeforge`, create `/opt/codeforge/.env`, build sandbox images (`bash backend/worker/build_images.sh`), and start stack (`docker compose up -d --build`).
2. Configure `/etc/hosts` for `master.codeforge.internal`, install `puppet-agent`, sign certificate on MASTER (`sudo puppetserver ca sign --all`), and run `sudo puppet agent -t`.
3. Verify Apache vhost (`infra/apache/codeforge.conf`) routes `/` -> `127.0.0.1:3000` and `/api/` -> `127.0.0.1:8000/api/` while denying `/api/v1/docs`.

### D. CLIENT2 (Nagios Monitoring)
1. Install `nagios4`, `nagios-plugins-contrib`, `nagios-nrpe-plugin`, `apache2`, `apache2-utils`.
2. Deploy `infra/nagios/objects/*.cfg` into `/etc/nagios4/conf.d/` and configure Apache authentication (`/etc/nagios4/htdigest.users`) so Nagios UI is never unauthenticated.
3. Verify configuration (`sudo nagios4 -v /etc/nagios4/nagios.cfg`) and restart `nagios4` + `apache2`.

---

## 6. Troubleshooting

- **Docker container execution fails with permission denied**: verify `/tmp/codeforge-workspaces` has mode `1777` and all 5 images (`codeforge-python`, `codeforge-c`, `codeforge-cpp`, `codeforge-java`, `codeforge-node`) are built on CLIENT1.
- **Nagios NRPE check returns `CHECK_NRPE: Error - Could not complete SSL handshake`**: ensure `allowed_hosts=127.0.0.1,172.31.45.253` is set in `/etc/nagios/nrpe.cfg` on CLIENT1 and port `5666/tcp` is open from CLIENT2's private IP.
- **Puppet Server OOM on `t3.micro`**: verify 2 GB swap is active and `/etc/default/puppetserver` uses `-Xms256m -Xmx384m`.
