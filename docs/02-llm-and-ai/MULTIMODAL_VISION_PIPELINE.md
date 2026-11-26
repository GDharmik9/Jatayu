# Multimodal Vision Pipeline (`MULTIMODAL_VISION_PIPELINE.md`)

## 1. Client-Side Pre-Processing (`compressRoomImage`)

Before uploading to `POST /api/audit`, `apps/web/src/lib/imagePrep.ts` compresses the image in-browser:
1. Loads the `File` into an `HTMLImageElement` via `URL.createObjectURL`.
2. Scales proportionally so `Math.max(width, height) <= 1024px`.
3. Draws onto an HTML5 `<canvas>` and exports as `image/jpeg` at `0.82` quality.
4. Revokes the object URL immediately to prevent memory leaks.

## 2. Server-Side Multimodal Request (`/api/audit`)

1. Parses `multipart/form-data`: `image`, `roomNote`, `telemetry`, `profile`, `preferredLanguage`.
2. Returns HTTP `400` if `image` is missing.
3. Converts `image` bytes to `base64` and passes `inlineData: { mimeType, data }` alongside the text prompt to `gemini-2.5-flash`.

## 3. Image Validation Guardrail

If the uploaded image does not show an indoor room, window, balcony door, kitchen, or ventilation fixture (e.g., selfie, street, blank screen):
- `isValidRoomImage` returns `false`.
- `rejectionReason` explains what to capture instead.
- UI renders an amber alert banner without displaying fabricated hazards.
