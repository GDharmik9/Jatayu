import { NextResponse } from "next/server";
import { jatayuOpenApiSpec } from "@/lib/openapiSpec";

export async function GET() {
  return NextResponse.json(jatayuOpenApiSpec);
}
