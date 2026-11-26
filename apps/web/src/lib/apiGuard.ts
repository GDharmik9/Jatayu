import crypto from "node:crypto";
import { NextResponse } from "next/server";

export interface ApiGuardOptions {
  maxRequests?: number;
  windowMs?: number;
  maxBodyBytes?: number;
}

const DEFAULT_MAX_REQUESTS = 20;
const DEFAULT_WINDOW_MS = 60_000;
const DEFAULT_MAX_BODY_BYTES = 32 * 1024; // 32 KB
const TOKEN_TTL_MS = 15 * 60_000; // 15 minutes

// In-memory sliding-window store keyed by client identifier + route path
const rateLimitStore = new Map<string, number[]>();

export function resetRateLimitStore(): void {
  rateLimitStore.clear();
}

function getSessionSecret(): string {
  return (
    process.env.JATAYU_SESSION_SECRET ||
    process.env.JATAYU_API_KEY ||
    "jatayu-dev-session-secret"
  );
}

export function getAllowedOrigins(): string[] {
  const raw = process.env.ALLOWED_ORIGINS || "http://localhost:3000";
  return raw
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
}

export function isAllowedOriginValue(req: Request, origin: string): boolean {
  const allowed = getAllowedOrigins();
  if (allowed.includes(origin)) return true;

  // Allow genuine same-origin requests matching Host / X-Forwarded-Host
  const host =
    req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (host) {
    if (origin === `http://${host}` || origin === `https://${host}`) {
      return true;
    }
  }

  // Allow localhost <-> 127.0.0.1 <-> [::1] on matching ports when localhost is in ALLOWED_ORIGINS
  try {
    const parsedOrigin = new URL(origin);
    const localHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);
    if (localHosts.has(parsedOrigin.hostname)) {
      const hasLocalAllowed = allowed.some((a) => {
        try {
          const u = new URL(a);
          return localHosts.has(u.hostname) && u.port === parsedOrigin.port;
        } catch {
          return false;
        }
      });
      if (hasLocalAllowed) return true;
    }
  } catch {
    // Ignore invalid origin URL
  }

  try {
    const reqUrl = new URL(req.url);
    if (origin === reqUrl.origin) return true;
  } catch {
    // Ignore invalid request URLs
  }
  return false;
}

export function isOriginAllowed(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) {
    // Same-origin / server-to-server requests without an Origin header are permitted
    return true;
  }
  return isAllowedOriginValue(req, origin);
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function extractOriginBinding(req: Request): string {
  const origin = req.headers.get("origin");
  if (origin) return origin;
  const referer = req.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).origin;
    } catch {
      return "same-origin";
    }
  }
  return "same-origin";
}

export function issueClientToken(req: Request): {
  token: string;
  expiresAt: number;
} {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const ua = req.headers.get("user-agent") || "unknown";
  const origin = extractOriginBinding(req);
  const payload = Buffer.from(
    JSON.stringify({ exp: expiresAt, ua, origin }),
    "utf8"
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  return { token: `${payload}.${sig}`, expiresAt };
}

export function verifyClientToken(req: Request, token: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  if (!safeEqual(sig, expectedSig)) return false;

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { exp?: number; ua?: string; origin?: string };

    if (!decoded.exp || Date.now() > decoded.exp) return false;

    const currentUa = req.headers.get("user-agent") || "unknown";
    if (decoded.ua !== currentUa) return false;

    const reqOrigin = req.headers.get("origin");
    if (reqOrigin && decoded.origin !== "same-origin" && decoded.origin !== reqOrigin) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function verifyApiKey(req: Request): boolean {
  const configuredKey = process.env.JATAYU_API_KEY;
  if (!configuredKey) return false;

  const xApiKey = req.headers.get("x-api-key");
  if (xApiKey && safeEqual(xApiKey, configuredKey)) {
    return true;
  }

  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (bearer && safeEqual(bearer, configuredKey)) {
      return true;
    }
  }

  return false;
}

function getClientKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "local";
  const pathname = (() => {
    try {
      return new URL(req.url).pathname;
    } catch {
      return "/api";
    }
  })();
  return `${ip}:${pathname}`;
}

export function buildCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin");
  const headers: Record<string, string> = {
    Vary: "Origin",
  };
  if (origin && isOriginAllowed(req)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] =
      "Content-Type, x-api-key, Authorization, x-jatayu-client-token";
  }
  return headers;
}

export async function withApiGuard(
  req: Request,
  handler: (req: Request) => Promise<NextResponse>,
  options: ApiGuardOptions = {}
): Promise<NextResponse> {
  const corsHeaders = buildCorsHeaders(req);

  // 1. Strict Origin & CORS Enforcement
  if (!isOriginAllowed(req)) {
    return NextResponse.json(
      { error: "Forbidden: Origin not allowed" },
      { status: 403, headers: corsHeaders }
    );
  }

  // 2. Access Key & HMAC Session Token Verification
  const clientToken = req.headers.get("x-jatayu-client-token");
  const isAuthorized =
    verifyApiKey(req) || (clientToken ? verifyClientToken(req, clientToken) : false);

  if (!isAuthorized) {
    return NextResponse.json(
      { error: "Unauthorized: Valid API key or session token required" },
      { status: 401, headers: corsHeaders }
    );
  }

  // 3. Payload Size Guard
  const maxBodyBytes = options.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES;
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const length = Number(contentLengthHeader);
    if (Number.isFinite(length) && length > maxBodyBytes) {
      return NextResponse.json(
        { error: "Payload Too Large" },
        { status: 413, headers: corsHeaders }
      );
    }
  }

  // 4. Sliding-Window Rate Limiter
  const maxRequests = options.maxRequests ?? DEFAULT_MAX_REQUESTS;
  const windowMs = options.windowMs ?? DEFAULT_WINDOW_MS;
  const now = Date.now();
  const key = getClientKey(req);
  const timestamps = (rateLimitStore.get(key) || []).filter(
    (ts) => now - ts < windowMs
  );

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    rateLimitStore.set(key, timestamps);
    return NextResponse.json(
      { error: "Too Many Requests: Rate limit exceeded" },
      {
        status: 429,
        headers: {
          ...corsHeaders,
          "Retry-After": String(retryAfterSec),
        },
      }
    );
  }

  timestamps.push(now);
  rateLimitStore.set(key, timestamps);

  // 5. Execute Route Handler
  const res = await handler(req);
  Object.entries(corsHeaders).forEach(([k, v]) => res.headers.set(k, v));
  return res;
}
