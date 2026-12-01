import { NextResponse } from "next/server";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "admin"), 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded.", code: "RATE_LIMITED" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }
  return NextResponse.json(
    { error: "Admin routes are disabled and protected.", code: "FORBIDDEN" },
    { status: 403 }
  );
}

export async function POST(request: Request) {
  return GET(request);
}
