import { NextResponse } from "next/server";
import {
  buildCorsHeaders,
  isAllowedOriginValue,
  isOriginAllowed,
  issueClientToken,
} from "@/lib/apiGuard";

export async function GET(req: Request) {
  const corsHeaders = buildCorsHeaders(req);

  if (!isOriginAllowed(req)) {
    return NextResponse.json(
      { error: "Forbidden: Origin not allowed" },
      { status: 403, headers: corsHeaders }
    );
  }

  const referer = req.headers.get("referer");
  if (referer && !req.headers.get("origin")) {
    try {
      const refOrigin = new URL(referer).origin;
      if (!isAllowedOriginValue(req, refOrigin)) {
        return NextResponse.json(
          { error: "Forbidden: Referer not allowed" },
          { status: 403, headers: corsHeaders }
        );
      }
    } catch {
      return NextResponse.json(
        { error: "Forbidden: Invalid Referer" },
        { status: 403, headers: corsHeaders }
      );
    }
  }

  const { token, expiresAt } = issueClientToken(req);
  return NextResponse.json({ token, expiresAt }, { headers: corsHeaders });
}
