import { getServerConfig } from "./env";

export const ACCESS_COOKIE = "pi_sb_access";
export const REFRESH_COOKIE = "pi_sb_refresh";

export function isSupabaseConfigured(): boolean {
  const cfg = getServerConfig();
  return Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
}

export function getSupabaseBase(): { url: string; anonKey: string } | null {
  const cfg = getServerConfig();
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return null;
  return {
    url: cfg.supabaseUrl.replace(/\/+$/, ""),
    anonKey: cfg.supabaseAnonKey,
  };
}

export function buildCookieOptions(maxAgeSeconds: number) {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export interface SupabaseAuthUser {
  id: string;
  email: string;
  emailConfirmed: boolean;
}

export async function fetchSupabaseUser(accessToken: string): Promise<SupabaseAuthUser | null> {
  const sb = getSupabaseBase();
  if (!sb || !accessToken) return null;

  try {
    const res = await fetch(`${sb.url}/auth/v1/user`, {
      method: "GET",
      headers: {
        apikey: sb.anonKey,
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      id?: string;
      email?: string;
      email_confirmed_at?: string | null;
    };
    if (!data?.id || !data?.email) return null;
    return {
      id: data.id,
      email: data.email,
      emailConfirmed: Boolean(data.email_confirmed_at),
    };
  } catch {
    return null;
  }
}
