import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  fetchSupabaseUser,
  isSupabaseConfigured,
} from "@/lib/supabase-rest";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ configured: false, user: null });
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE)?.value || "";
  if (!accessToken) {
    return NextResponse.json({ configured: true, user: null });
  }

  const user = await fetchSupabaseUser(accessToken);
  return NextResponse.json({ configured: true, user });
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(ACCESS_COOKIE);
  response.cookies.delete(REFRESH_COOKIE);
  return response;
}
