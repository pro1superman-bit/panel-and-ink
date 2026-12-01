import { NextResponse } from "next/server";
import { getServerConfig } from "@/lib/env";
import { checkRateLimit, getClientKey, isHoneypotTriggered } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/security";

const MAX_JSON_BYTES = 8 * 1024;

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "auth"), 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: "Too many authentication attempts. Try again shortly.",
        code: "RATE_LIMITED",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_JSON_BYTES) {
    return NextResponse.json(
      { error: "Request body too large.", code: "PAYLOAD_TOO_LARGE" },
      { status: 413 }
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload.", code: "BAD_REQUEST" },
      { status: 400 }
    );
  }

  if (isHoneypotTriggered(body.website) || isHoneypotTriggered(body.honeypot)) {
    return NextResponse.json(
      { error: "Request rejected.", code: "BOT_DETECTED" },
      { status: 400 }
    );
  }

  // Sanitize any submitted identifier before rejecting in local-beta mode
  sanitizeText(body.email, 160);

  const config = getServerConfig();
  if (!config.sessionSecret || !config.databaseUrl) {
    return NextResponse.json(
      {
        error:
          "User accounts are not configured yet. Panel & Ink currently runs in local-only beta mode with no sign-in required.",
        code: "NOT_CONFIGURED",
      },
      { status: 501 }
    );
  }

  return NextResponse.json(
    {
      error: "Authentication is disabled until a real database is connected.",
      code: "NOT_CONFIGURED",
    },
    { status: 501 }
  );
}
