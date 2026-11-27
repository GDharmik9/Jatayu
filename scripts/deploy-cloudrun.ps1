<#
.SYNOPSIS
  Deploy Jatayu FastAPI Physics Engine (jatayu-api) and Next.js Web App (jatayu-web)
  to Google Cloud Run.
#>
param(
  [string]$ProjectId = $(gcloud config get-value project),
  [string]$Region = "asia-south1",
  [string]$GeminiApiKey = $env:GEMINI_API_KEY,
  [string]$WaqiToken = $(if ($env:WAQI_TOKEN) { $env:WAQI_TOKEN } else { "demo" })
)

$ErrorActionPreference = "Stop"

Write-Host "Deploying jatayu-api to Cloud Run ($ProjectId / $Region)..." -ForegroundColor Cyan
gcloud run deploy jatayu-api `
  --source apps/api `
  --project $ProjectId `
  --region $Region `
  --platform managed `
  --allow-unauthenticated `
  --port 8080 `
  --set-env-vars "GEMINI_API_KEY=$GeminiApiKey"

$apiUrl = gcloud run services describe jatayu-api `
  --project $ProjectId `
  --region $Region `
  --format "value(status.url)"

Write-Host "Deploying jatayu-web to Cloud Run (API: $apiUrl)..." -ForegroundColor Cyan
gcloud run deploy jatayu-web `
  --source . `
  --project $ProjectId `
  --region $Region `
  --platform managed `
  --allow-unauthenticated `
  --port 8080 `
  --set-env-vars "GEMINI_API_KEY=$GeminiApiKey,WAQI_TOKEN=$WaqiToken,NEXT_PUBLIC_FASTAPI_URL=$apiUrl"

Write-Host "Deployment complete!" -ForegroundColor Green
