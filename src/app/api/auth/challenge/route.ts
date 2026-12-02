import { NextResponse } from "next/server";
import { issueAuthChallenge } from "@/lib/auth-challenge";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "auth-challenge"), 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many security check requests. Wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  const challenge = issueAuthChallenge();
  return NextResponse.json(
    {
      question: challenge.question,
      hint: challenge.hint,
      token: challenge.token,
      expiresAt: challenge.expiresAt,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
