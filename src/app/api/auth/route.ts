import { NextResponse } from "next/server";
import { checkRateLimit, getClientKey, isHoneypotTriggered } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/security";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  buildCookieOptions,
  getSupabaseBase,
} from "@/lib/supabase-rest";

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

  const mode = typeof body.mode === "string" ? body.mode : "signin";
  const email = sanitizeText(body.email, 160).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Enter a valid email address.", code: "INVALID_EMAIL" },
      { status: 400 }
    );
  }

  const sb = getSupabaseBase();
  if (!sb) {
    return NextResponse.json(
      {
        error:
          "Cloud accounts are not connected yet. Panel & Ink currently runs in local-only mode with no sign-in required.",
        code: "NOT_CONFIGURED",
      },
      { status: 501 }
    );
  }

  try {
    // 1. Password Reset (never reveals whether email exists)
    if (mode === "reset") {
      await fetch(`${sb.url}/auth/v1/recover`, {
        method: "POST",
        headers: {
          apikey: sb.anonKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });
      return NextResponse.json({
        ok: true,
        message: "If an account exists for that email, a password reset link is on its way.",
      });
    }

    if (password.length < 10 || password.length > 128) {
      return NextResponse.json(
        { error: "Use a password between 10 and 128 characters.", code: "INVALID_PASSWORD" },
        { status: 400 }
      );
    }

    // 2. Sign Up (non-enumerating response)
    if (mode === "signup") {
      const res = await fetch(`${sb.url}/auth/v1/signup`, {
        method: "POST",
        headers: {
          apikey: sb.anonKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        return NextResponse.json(
          {
            error: "We couldn't complete sign-up right now. Double-check your email or try signing in.",
            code: "SIGNUP_FAILED",
          },
          { status: 400 }
        );
      }

      const data = (await res.json()) as {
        access_token?: string;
        refresh_token?: string;
        user?: { id?: string; email?: string };
      };

      const response = NextResponse.json({
        ok: true,
        needsVerification: !data.access_token,
        user: data.access_token && data.user?.id ? { id: data.user.id, email: data.user.email || email } : null,
        message: data.access_token
          ? "Account created and signed in."
          : "Check your inbox to verify your email address before signing in.",
      });

      if (data.access_token) {
        response.cookies.set(ACCESS_COOKIE, data.access_token, buildCookieOptions(60 * 60));
      }
      if (data.refresh_token) {
        response.cookies.set(REFRESH_COOKIE, data.refresh_token, buildCookieOptions(60 * 60 * 24 * 14));
      }
      return response;
    }

    // 3. Sign In (email + password)
    const res = await fetch(`${sb.url}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        apikey: sb.anonKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      return NextResponse.json(
        {
          error: "Those sign-in details don't match our records.",
          code: "INVALID_CREDENTIALS",
        },
        { status: 401 }
      );
    }

    const data = (await res.json()) as {
      access_token?: string;
      refresh_token?: string;
      user?: { id?: string; email?: string };
    };

    if (!data.access_token || !data.user?.id) {
      return NextResponse.json(
        { error: "Sign-in did not return an active session. Try again.", code: "SESSION_ERROR" },
        { status: 502 }
      );
    }

    const response = NextResponse.json({
      ok: true,
      user: { id: data.user.id, email: data.user.email || email },
      message: "Signed in safely.",
    });

    response.cookies.set(ACCESS_COOKIE, data.access_token, buildCookieOptions(60 * 60));
    if (data.refresh_token) {
      response.cookies.set(REFRESH_COOKIE, data.refresh_token, buildCookieOptions(60 * 60 * 24 * 14));
    }
    return response;
  } catch {
    return NextResponse.json(
      { error: "Sign-in service is temporarily unavailable. Your local drafts remain safe.", code: "SERVICE_UNAVAILABLE" },
      { status: 503 }
    );
  }
}
