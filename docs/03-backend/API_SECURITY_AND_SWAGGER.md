# API Security & Swagger UI (`API_SECURITY_AND_SWAGGER.md`)

All `/api/*` routes in `apps/web` are protected by `withApiGuard` (`apps/web/src/lib/apiGuard.ts`) to prevent unauthorized public abuse of Gemini API quotas.

---

## 1. Dual Authentication Scheme

1. **External / Swagger API Key (`x-api-key` or `Authorization: Bearer <token>`):**
   - Verified against `process.env.JATAYU_API_KEY` using `crypto.timingSafeEqual` (constant-time comparison).
   - Used by external integrations, automated tests, and the interactive **Swagger UI** (`/api-docs`).
2. **Short-Lived Browser Session Token (`x-jatayu-client-token`):**
   - Issued by `GET /api/auth/token` with a **15-minute** expiry (`expiresAt`).
   - Signed with HMAC-SHA256 (`process.env.JATAYU_SESSION_SECRET`) and bound to `User-Agent` + `Origin`.
   - Automatically fetched, cached, and attached by `apps/web/src/services/apiClient.ts`.
3. **Failure Response:** Missing or invalid credentials return `401 Unauthorized` (`{ error: "Unauthorized: Valid API key or session token required" }`).

---

## 2. Origin / CORS Lock

- `ALLOWED_ORIGINS` (comma-separated, default `http://localhost:3000`) defines permitted browser origins.
- Requests carrying a disallowed `Origin` header are rejected with `403 Forbidden`.
- Wildcard `*` CORS headers are never emitted alongside credentials.

---

## 3. Sliding-Window Rate Limiter & Payload Guards

| Route | Rate Limit | Max Body Size | Status on Breach |
| :--- | :--- | :--- | :--- |
| `/api/plan` | `20 req / 60s` | `32 KB` | `429` (`Retry-After`) / `413` |
| `/api/simulate` | `20 req / 60s` | `32 KB` | `429` (`Retry-After`) / `413` |
| `/api/community` | `20 req / 60s` | `32 KB` | `429` (`Retry-After`) / `413` |
| `/api/audit` | `6 req / 60s` | `5 MB` | `429` (`Retry-After`) / `413` |

---

## 4. OpenAPI 3.0.3 Spec & Interactive Swagger UI

- **OpenAPI Spec:** `GET /api/openapi.json` (`apps/web/src/lib/openapiSpec.ts`) documents all endpoints, `multipart/form-data` upload for `/api/audit`, and `ApiKeyAuth` / `BearerAuth` security schemes.
- **Swagger UI:** `/api-docs` (`apps/web/src/app/api-docs/page.tsx`) dynamically loads `swagger-ui-react` with `ssr: false`. Set `ENABLE_SWAGGER_UI=false` in production to return `404 Not Found`.
