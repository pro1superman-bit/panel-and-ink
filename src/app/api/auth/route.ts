import { NextResponse } from "next/server";
import { verifyAuthChallenge } from "@/lib/auth-challenge";
import { checkRateLimit, getClientKey, isHoneypotTriggered } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/security";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  buildCookieOptions,
  getSupabaseBase,
} from "@/lib/supabase-rest";

const MAX_JSON_BYTES = 8 * 1024;

const COMMON_WEAK_PASSWORDS = new Set([
  "1234567890",
  "12345678901",
  "123456789012",
  "password123",
  "password1234",
  "qwerty12345",
  "qwertyuiop",
  "letmein1234",
  "admin12345",
  "welcome1234",
]);

function validateStrongPassword(password: string): string | null {
  if (password.length < 10 || password.length > 128) {
    return "Use a password between 10 and 128 characters.";
  }
  if (COMMON_WEAK_PASSWORDS.has(password.toLowerCase())) {
    return "That password is too common. Choose a more unique passphrase.";
  }
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumberOrSymbol = /[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(password);
  if (!hasLetter || !hasNumberOrSymbol) {
    return "Include at least one letter and one number or symbol in your password.";
  }
  return null;
}

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "auth"), 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: "Too many authentication attempts. Wait 1 minute and try again.",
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

  // Server-verified dynamic human check:
  // Always required on signup (prevents automated account creation) and verified on signin/reset when provided.
  const shouldVerifyChallenge =
    mode === "signup" || Boolean(body.challengeToken) || Boolean(body.challengeAnswer);

  if (shouldVerifyChallenge) {
    const check = verifyAuthChallenge(body.challengeToken, body.challengeAnswer);
    if (!check.ok) {
      return NextResponse.json(
        {
          error: check.reason || "Please complete the fresh security check below.",
          code: "CHALLENGE_FAILED",
        },
        { status: 400 }
      );
    }
  }

  try {
    // 1. Password Reset (never reveals whether email exists)
    if (mode === "reset") {
      const res = await fetch(`${sb.url}/auth/v1/recover`, {
        method: "POST",
        headers: {
          apikey: sb.anonKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });
      if (res.status === 429) {
        return NextResponse.json(
          {
            error: "Email delivery is temporarily rate-limited. Please wait a few minutes and try again.",
            code: "EMAIL_RATE_LIMIT",
          },
          { status: 429 }
        );
      }
      return NextResponse.json({
        ok: true,
        message: "If an account exists for that email, a password reset link is on its way.",
      });
    }

    if (mode === "signup") {
      const pwError = validateStrongPassword(password);
      if (pwError) {
        return NextResponse.json(
          { error: pwError, code: "WEAK_PASSWORD" },
          { status: 400 }
        );
      }
    } else if (password.length < 10 || password.length > 128) {
      return NextResponse.json(
        { error: "Use a password between 10 and 128 characters.", code: "INVALID_PASSWORD" },
        { status: 400 }
      );
    }

    // 2. Sign Up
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
        const errBody = (await res.json().catch(() => ({}))) as {
          error_code?: string;
          msg?: string;
          message?: string;
        };
        const errCode = (errBody.error_code || "").toLowerCase();
        const errMsg = (errBody.msg || errBody.message || "").toLowerCase();

        if (res.status === 429 || errCode.includes("rate_limit") || errMsg.includes("rate limit")) {
          return NextResponse.json(
            {
              error:
                "Too many sign-up requests right now. Wait a few minutes, or switch to Sign In if you already have an account.",
              code: "EMAIL_RATE_LIMIT",
            },
            { status: 429 }
          );
        }

        if (errCode.includes("user_already_exists") || errMsg.includes("already registered")) {
          return NextResponse.json(
            {
              error: "An account with this email already exists. Switch to the Sign In tab to log in.",
              code: "USER_EXISTS",
            },
            { status: 400 }
          );
        }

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
        user?: { id?: string; email?: string; identities?: unknown[] };
      };

      if (!data.access_token && Array.isArray(data.user?.identities) && data.user.identities.length === 0) {
        return NextResponse.json(
          {
            error: "This email is already registered. Switch to the Sign In tab and enter your password.",
            code: "USER_EXISTS",
          },
          { status: 400 }
        );
      }

      const response = NextResponse.json({
        ok: true,
        needsVerification: !data.access_token,
        user: data.access_token && data.user?.id ? { id: data.user.id, email: data.user.email || email } : null,
        message: data.access_token
          ? "Account created and signed in."
          : "Check your inbox to verify your email address, then sign in.",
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
      const errBody = (await res.json().catch(() => ({}))) as {
        error_code?: string;
        error_description?: string;
        msg?: string;
      };
      const code = (errBody.error_code || "").toLowerCase();
      const desc = (errBody.error_description || errBody.msg || "").toLowerCase();

      if (code === "email_not_confirmed" || desc.includes("email not confirmed")) {
        return NextResponse.json(
          {
            error: "Please confirm your email address using the link sent to your inbox before signing in.",
            code: "EMAIL_NOT_CONFIRMED",
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        {
          error: "Incorrect email or password. Double-check both and try again.",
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
