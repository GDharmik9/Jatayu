# Deploying Jatayu to Google Cloud Run

## 1. Prerequisites
- Authenticated `gcloud` CLI with your target project selected (`gcloud config set project <PROJECT_ID>`).
- Enable required APIs:
  ```bash
  gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com
  ```

## 2. Automated Dual-Service Deploy (`jatayu-api` + `jatayu-web`)
From the monorepo root (`d:/projects-bhim/Jatayu`), run [scripts/deploy-cloudrun.ps1](../../scripts/deploy-cloudrun.ps1):
```powershell
$env:GEMINI_API_KEY = "<YOUR_GEMINI_API_KEY>"
$env:WAQI_TOKEN = "<YOUR_WAQI_TOKEN>"
.\scripts\deploy-cloudrun.ps1 -ProjectId dailyrhythm-506815 -Region asia-south1
```
This deploys `jatayu-api` from `apps/api/Dockerfile` (port `8080`), captures its Cloud Run URL, and deploys `jatayu-web` from the root `Dockerfile` with `NEXT_PUBLIC_FASTAPI_URL` wired automatically.

## 3. Direct Web-Only Deploy from Source (Fastest)
From the monorepo root (`d:/projects-bhim/Jatayu`):
```bash
gcloud run deploy jatayu-web \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --port 8080 \
  --set-env-vars "GEMINI_MODEL=gemini-3.5-flash-lite,WAQI_TOKEN=demo,ENABLE_SWAGGER_UI=true,ALLOWED_ORIGINS=https://jatayu-web-xxxx.a.run.app"
```
Then add your sensitive secrets (`GEMINI_API_KEY`, `JATAYU_API_KEY`, `JATAYU_SESSION_SECRET`) via Cloud Run Console or Secret Manager (`--set-secrets`).

## 4. Health Check Endpoints
Cloud Run readiness/liveness probes can target:
- `jatayu-web`: `GET /api/health` -> `{ "status": "ok", "service": "jatayu-web", "timestamp": "..." }`
- `jatayu-api`: `GET /health` -> `{ "status": "ok" }`

## 5. Production Hardening Checklist
- Set `ALLOWED_ORIGINS` to your exact Cloud Run URL (`https://...run.app`).
- Set `ENABLE_SWAGGER_UI=false` if you want `/api-docs` disabled in production.
- Store `GEMINI_API_KEY`, `JATAYU_API_KEY`, and `JATAYU_SESSION_SECRET` in **Google Secret Manager**.
