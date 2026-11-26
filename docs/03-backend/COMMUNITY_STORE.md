# Community Store & Civic Drafter (`COMMUNITY_STORE.md`)

Implemented in `apps/web/src/app/api/community/route.ts`.

## 1. Pre-Seeded Store
`REPORTS_STORE` is initialized with 4 realistic neighborhood reports across New Delhi, Gurugram, and Bhopal (`GARBAGE_BURNING`, `CONSTRUCTION_DUST`, `INDUSTRIAL_SMOKE`, `TRAFFIC_IDLING`) so the Community Smog Watch tab is immediately populated on first load.

## 2. Clustering & Civic Escalation
On `GET` and `POST`, `buildDigest(city, reports)` sends the city's active reports to Gemini 2.5 Flash using `COMMUNITY_SYSTEM_INSTRUCTION` and `communityDigestSchema`, returning:
- `aiClusterSummary`: Deduplicated pattern summary of local hotspots.
- `hotspotSeverity`: `"CRITICAL" | "ELEVATED" | "MODERATE"`.
- `municipalComplaintDraft`: Ready-to-copy formal complaint to the Municipal Commissioner / State Pollution Control Board.
- `rwaWhatsAppNotice`: Concise, non-confrontational RWA WhatsApp alert.
