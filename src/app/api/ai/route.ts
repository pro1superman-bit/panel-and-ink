import { NextResponse } from "next/server";
import { getServerConfig } from "@/lib/env";
import { checkRateLimit, getClientKey, isHoneypotTriggered } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/security";

const MAX_JSON_BYTES = 16 * 1024;

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "ai"), 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: "Rate limit exceeded. Try again shortly.",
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

  const cleanPrompt = sanitizeText(body.prompt, 400);
  if (!cleanPrompt) {
    return NextResponse.json(
      { error: "Prompt cannot be empty.", code: "INVALID_INPUT" },
      { status: 400 }
    );
  }

  const config = getServerConfig();
  if (!config.aiApiKey) {
    return NextResponse.json(
      {
        error:
          "No AI provider is configured in this build. Your episode drafts remain strictly local in your browser.",
        code: "NOT_CONFIGURED",
      },
      { status: 501 }
    );
  }

  return NextResponse.json(
    {
      error: "AI integration is intentionally disabled in local beta.",
      code: "NOT_CONFIGURED",
    },
    { status: 501 }
  );
}
