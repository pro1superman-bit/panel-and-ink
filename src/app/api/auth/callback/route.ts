import { NextResponse } from "next/server";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  buildCookieOptions,
  fetchSupabaseUser,
  getSupabaseBase,
} from "@/lib/supabase-rest";

/**
 * Verifies a Supabase email-confirmation access token returned in the URL hash
 * and exchanges it for secure HTTP-only session cookies.
 */
export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "auth-cb"), 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many verification attempts. Please wait a moment." },
      { status: 429 }
    );
  }

  const sb = getSupabaseBase();
  if (!sb) {
    return NextResponse.json(
      { error: "Cloud accounts are not configured yet." },
      { status: 501 }
    );
  }

  let body: { access_token?: string; refresh_token?: string } = {};
  try {
    body = (await request.json()) as { access_token?: string; refresh_token?: string };
  } catch {
    return NextResponse.json({ error: "Invalid verification payload." }, { status: 400 });
  }

  const accessToken = typeof body.access_token === "string" ? body.access_token.trim() : "";
  const refreshToken = typeof body.refresh_token === "string" ? body.refresh_token.trim() : "";

  if (!accessToken || accessToken.length > 4096) {
    return NextResponse.json({ error: "Missing or invalid verification token." }, { status: 400 });
  }

  const user = await fetchSupabaseUser(accessToken);
  if (!user) {
    return NextResponse.json(
      { error: "That email link has expired or was already used. Sign in below with your email and password." },
      { status: 401 }
    );
  }

  const response = NextResponse.json({
    ok: true,
    user,
    message: "Email verified — you are now signed in!",
  });

  response.cookies.set(ACCESS_COOKIE, accessToken, buildCookieOptions(60 * 60));
  if (refreshToken && refreshToken.length <= 2048) {
    response.cookies.set(REFRESH_COOKIE, refreshToken, buildCookieOptions(60 * 60 * 24 * 14));
  }
  return response;
}
