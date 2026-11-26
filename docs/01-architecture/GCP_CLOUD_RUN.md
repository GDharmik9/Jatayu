# Deploying Jatayu to Google Cloud Run

## 1. Prerequisites
- Authenticated `gcloud` CLI with your target project selected (`gcloud config set project <PROJECT_ID>`).
- Enable required APIs:
  ```bash
  gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com
  ```

## 2. Direct Deploy from Source (Fastest)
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

## 3. Health Check Endpoint
Cloud Run readiness/liveness probes can target:
- `GET /api/health` -> `{ "status": "ok", "service": "jatayu-web", "timestamp": "..." }`

## 4. Production Hardening Checklist
- Set `ALLOWED_ORIGINS` to your exact Cloud Run URL (`https://...run.app`).
- Set `ENABLE_SWAGGER_UI=false` if you want `/api-docs` disabled in production.
- Store `GEMINI_API_KEY`, `JATAYU_API_KEY`, and `JATAYU_SESSION_SECRET` in **Google Secret Manager**.
