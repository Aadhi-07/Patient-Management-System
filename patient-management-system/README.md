# Distributed Task Execution Engine

A background job system built from scratch. Clients submit jobs over a REST API, a pool of workers runs them, and the engine handles priorities, retries, dependencies and worker crashes. Think of it as a small, readable version of what Celery or Sidekiq do internally.

**Live demo (Render free tier):** https://distributed-task-engine.onrender.com/docs

> The demo sleeps when idle, so the first request can take about a minute. The job types are simulated ML workloads. The engine around them is the real part.

![Architecture](docs/images/architecture.png)

---

## Why this exists

Every backend eventually needs to run slow work (reports, emails, ML jobs) without making the caller wait. I wanted to learn what happens when a worker dies halfway through a job, so I built the queue, the workers, the recovery logic and the monitoring myself, and tested the failure cases.

## Features

- **Priority scheduling** with Redis sorted sets (priorities 0 to 9, first-in first-out inside a priority)
- **Atomic job claiming** with a Redis Lua script plus a Postgres row lock, so two workers never run the same job
- **Retries** with exponential backoff and jitter, then a **dead-letter queue**
- **Dead-worker recovery**: workers send heartbeats, and the jobs of a worker that goes silent are requeued
- **At-least-once delivery** with **idempotency keys** to prevent duplicate submissions
- **Job dependencies (DAG)** with cycle detection on submit and fail-fast when a parent fails
- **Timeouts, cancellation, per-worker concurrency limits and per-job-type rate limits**
- **Load-aware assignment**: workers report CPU, memory and running-job count
- **Observability**: Prometheus metrics, a Grafana dashboard, structured JSON logs and request ids
- **Health probes**: `/health/live` and `/health/ready`
- **Packaged and deployable**: Docker, docker-compose, Render, and local Kubernetes manifests

## Architecture

```mermaid
flowchart LR
    C[Client] -->|POST /jobs| API[FastAPI API]
    API -->|persist job| PG[(PostgreSQL)]
    API -->|enqueue| R[(Redis<br/>priority + delayed queues)]
    R -->|atomic claim| W1[Worker 1]
    R -->|atomic claim| W2[Worker 2]
    R -->|atomic claim| W3[Worker N]
    W1 -->|results, attempts| PG
    W2 -->|results, attempts| PG
    W3 -->|results, attempts| PG
    HB[Heartbeat monitor] -->|dead worker: requeue jobs| R
    API -->|/metrics| P[Prometheus]
    P --> G[Grafana]
```

**Postgres is the source of truth** for every job and attempt. **Redis holds what is waiting to run** and handles fast, atomic claims.

### Job lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> QUEUED
    QUEUED --> RUNNING
    RUNNING --> SUCCEEDED
    RUNNING --> FAILED
    FAILED --> QUEUED: retry after backoff
    FAILED --> DEAD: retries exhausted
    QUEUED --> CANCELLED
    SUCCEEDED --> [*]
    DEAD --> [*]
```

Each execution try is stored as an **attempt** (worker, start and finish time, error, duration), so a job's full history is visible.

## Tech stack

| Area | Tools |
|---|---|
| API | Python, FastAPI, Pydantic |
| Queue and coordination | Redis (sorted sets, Lua scripts) |
| Storage | PostgreSQL, SQLAlchemy 2.0 (async), Alembic |
| Monitoring | Prometheus, Grafana, structured JSON logging |
| Packaging and deploy | Docker, docker-compose, Render, Kubernetes (local) |
| Testing and CI | pytest, GitHub Actions |

## Job types

| `job_type` | Purpose |
|---|---|
| `model_training` | Simulated ML training |
| `model_inference` | Simulated prediction |
| `batch_scoring` | Simulated scoring of many records |
| `sleep` | Waits for a set time (handy for demos and tests) |
| `failing_task` | Always fails, to exercise retries and the dead-letter queue |

Add your own by registering a function:

```python
from app.tasks.registry import register_task

@register_task("send_report")
async def send_report(payload: dict) -> dict:
    ...
    return {"status": "sent"}
```

## API

| Method and path | What it does |
|---|---|
| `POST /jobs` | Submit a job |
| `GET /jobs` | List jobs, with filters |
| `GET /jobs/{id}` | Job status, result and attempts |
| `POST /jobs/{id}/cancel` | Cancel a job (409 if it already finished) |
| `POST /jobs/dag` | Submit a batch of dependent jobs |
| `GET /workers` | Registered workers and their health |
| `GET /metrics` | Prometheus metrics |
| `GET /health`, `/health/live`, `/health/ready` | Health checks |

Interactive docs are at `/docs`.

### Example

```bash
# Submit a job
curl -X POST https://distributed-task-engine.onrender.com/jobs \
  -H "Content-Type: application/json" \
  -d '{"job_type": "model_inference", "payload": {}, "priority": 5}'

# Check it (use the id from the response)
curl https://distributed-task-engine.onrender.com/jobs/<id>
```

If an API key is configured, add `-H "X-API-Key: <key>"`.

A job with a dependency:

```json
{
  "job_type": "batch_scoring",
  "payload": {},
  "priority": 5,
  "depends_on": ["<id of a job that already exists>"]
}
```

Leave out `depends_on` and `idempotency_key` unless you have real values. A fake parent id returns `400`, and reusing an idempotency key returns the existing job.

## Quick start

### Option 1: Docker Compose (easiest)

```bash
git clone https://github.com/Aadhi-07/distributed-task-engine.git
cd distributed-task-engine
docker compose up --build
```

Then open http://localhost:8000/docs.

### Option 2: Run locally

Requires Python 3.12+, Redis and PostgreSQL.

```bash
python -m venv .venv
# Windows: .\.venv\Scripts\Activate.ps1      Linux/Mac: source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env        # set DATABASE_URL and REDIS_URL

python -m alembic upgrade head
python -m uvicorn app.main:app --reload     # terminal 1: API
python -m app.worker                        # terminal 2 (and 3, 4...): workers
```

### Configuration

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string. `postgresql://` is converted to `postgresql+asyncpg://` automatically. |
| `REDIS_URL` | Redis connection string |
| `API_KEY` | Optional. When set, `/jobs*` and `/workers` require an `X-API-Key` header. |

See `.env.example` for the full list.

## Monitoring with Prometheus and Grafana

```bash
docker compose -f docker-compose.monitoring.yml up
```

- Grafana: http://localhost:3000 (user `admin`)
- Prometheus: http://localhost:9090 (check **Status, Targets**)

The monitoring stack scrapes the `/metrics` endpoint of the API, so it can watch a local instance or the live Render deployment (change the target in `monitoring/prometheus/prometheus.monitoring.yml`).

The dashboard shows active workers, queue depth, running jobs, retries, dead-letter queue size, failure rate, throughput, and p50, p95 and p99 execution latency.

![Grafana dashboard](docs/images/grafana-dashboard.png)

**Note on metrics:** workers run in separate processes from the API, so their in-memory counters never reach the API's `/metrics`. Completed-job counts and duration histograms are therefore computed from PostgreSQL at scrape time (`task_engine_db_*` metrics).

## Kubernetes (local)

The `k8s/` folder runs the whole engine on Docker Desktop's local Kubernetes: Postgres, Redis, a migration Job, the API, and 3 worker replicas, with health probes and small resource limits.

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/
kubectl get pods -n task-engine
kubectl port-forward -n task-engine service/task-engine-api 8000:8000
```

Prometheus and Grafana for the cluster are in `k8s/monitoring/`:

```bash
kubectl create configmap grafana-dashboard-task-engine -n task-engine \
  --from-file=monitoring/grafana/dashboards/
kubectl apply -f k8s/monitoring/
kubectl port-forward -n task-engine service/grafana 3000:3000
```

Try a failure: delete a worker pod and watch Kubernetes replace it while the engine requeues its job.

```bash
kubectl delete pod -n task-engine <worker-pod> --grace-period=0 --force
```

## Deploying to Render

The live demo runs on Render's free tier: a Python web service, Key Value (Redis) and Postgres.

- Build command: `pip install -r requirements.txt`
- Start command (the worker runs in the same service, because Render has no free background workers):

```bash
python -m app.worker & python -m alembic upgrade head && python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

- Environment variables: `DATABASE_URL`, `REDIS_URL` (use the internal URLs), and `API_KEY`.

**Free-tier limits to know about:** the service sleeps after about 15 minutes idle, Key Value does not persist data, the free Postgres expires after 30 days, and a single worker has no redundancy.

## Testing

```bash
python -m pytest -q
```

The suite has more than 60 tests, including:

- priority ordering and first-in first-out ordering within a priority
- atomic claiming with several workers and no duplicate execution
- retries, backoff and the dead-letter queue
- timeouts and cancellation
- DAG cycle detection, diamond dependencies and fail-fast on a failed parent
- dead-worker detection and requeue
- **chaos tests**: a worker killed mid-job and a Redis disconnect, verifying no job is lost

Redis and Postgres must be running. Stop any stray workers first, because they share the same queue and can disturb the concurrency tests.

## Benchmarks

Measured on my laptop, run in-process with simulated short jobs:

| Test | Result |
|---|---|
| 1,000 jobs, 6 workers x 4 slots | 1,000 succeeded, 0 failed |
| Processing throughput | about 42 jobs per second |
| Job submission throughput | about 25 jobs per second |
| Live Render smoke test, 30 jobs | 30 succeeded, 0 failed |
| Execution time on Render | median about 180 ms, nearly all under 500 ms |

```bash
python benchmarks/load_test_runner.py                     # local, in-process
python scripts/http_load.py --base-url http://localhost:8000 --jobs 100 --concurrency 10   # over HTTP
```

What these numbers do and don't mean:

- The bottleneck was **job submission** (API and database writes), not the workers.
- Only 24 jobs ran at the same time. The other 976 waited in the queue, so the scheduling latency in the report is mostly queue backlog.
- Jobs are short and simulated, and everything ran on one machine. This shows the engine's behaviour, not production capacity.
- p95 and p99 come from Prometheus histogram buckets, so they are estimates (for example "under 500 ms").

## Design decisions

- **Redis sorted sets for the queue.** The score encodes priority and enqueue time, giving ordered atomic pops in O(log n).
- **Lua claim plus a Postgres row lock.** Redis makes the pop atomic. The row lock makes the state change from QUEUED to RUNNING safe.
- **At-least-once, not exactly-once.** A worker can crash after doing the work but before recording it, so retries are necessary. Idempotency keys and idempotent tasks make duplicates harmless.
- **Jitter on retries.** Without it, jobs that failed together retry together and cause a spike.
- **Postgres as the source of truth.** The queue can be rebuilt from it, and job history is queryable.

## Project structure

```
app/
  api/         HTTP routes (jobs, workers, health, metrics)
  core/        config, database, Redis, logging, metrics
  models/      Job, JobAttempt, JobDependency, Worker
  scheduler/   priority queue, retries, heartbeats, DAG, rate limiter, load balancer
  services/    job and worker services
  tasks/       task registry and the simulated workloads
  worker/      worker process and executor
benchmarks/    local load test
scripts/       HTTP load generator
migrations/    Alembic migrations
monitoring/    Prometheus and Grafana configuration and dashboard
k8s/           Kubernetes manifests
docker/        Dockerfiles
tests/         unit, integration and chaos tests
docs/          design notes and images
```

## Limitations

- The job types are simulated. No real model runs.
- The Render demo has a single worker and free-tier infrastructure.
- Authentication is a single optional API key. There are no per-user accounts.
- Prometheus and Grafana run on my machine (or in a local cluster), not hosted online.
- The Kubernetes setup is local, with no autoscaling yet.

## Roadmap

- Autoscale workers on queue depth (HPA or KEDA)
- Prometheus alert rules (no workers alive, dead-letter queue above zero, high failure rate)
- A small Python client library and webhooks for job completion
- Redis Streams or a visibility timeout for claiming
- Per-user authentication and rate limiting

## Author

**Aadhithiya J**

- GitHub: [github.com/Aadhi-07](https://github.com/Aadhi-07)
- LinkedIn: [linkedin.com/in/aadhithiya-j-8a0671292](https://linkedin.com/in/aadhithiya-j-8a0671292)
- Portfolio: [aadhithiya-portfolio-07.vercel.app](https://aadhithiya-portfolio-07.vercel.app)
