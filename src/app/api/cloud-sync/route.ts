import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import {
  ACCESS_COOKIE,
  fetchSupabaseUser,
  getSupabaseBase,
} from "@/lib/supabase-rest";

const MAX_SYNC_BYTES = 1024 * 1024; // 1 MB JSON workspace cap

/**
 * Per-user Cloud Sync using Supabase PostgREST + Row-Level Security.
 * Uses the authenticated user's Bearer JWT so Postgres RLS enforces strict owner-only access.
 */
export async function GET(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "cloud-get"), 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many sync requests. Wait a moment." }, { status: 429 });
  }

  const sb = getSupabaseBase();
  if (!sb) {
    return NextResponse.json({ error: "Cloud sync is not configured yet.", code: "NOT_CONFIGURED" }, { status: 501 });
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ACCESS_COOKIE)?.value || "";
  const user = await fetchSupabaseUser(token);
  if (!user) {
    return NextResponse.json({ error: "Sign in to load your cloud workspace.", code: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const res = await fetch(
      `${sb.url}/rest/v1/projects?select=id,title,genre,creator_handle,description,characters_json,updated_at&owner_id=eq.${encodeURIComponent(user.id)}&order=updated_at.desc`,
      {
        headers: {
          apikey: sb.anonKey,
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return NextResponse.json({ error: "Could not read cloud projects right now." }, { status: 502 });
    }
    const projects = await res.json();
    return NextResponse.json({ ok: true, projects });
  } catch {
    return NextResponse.json({ error: "Cloud sync temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "cloud-post"), 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many sync requests. Wait a moment." }, { status: 429 });
  }

  const sb = getSupabaseBase();
  if (!sb) {
    return NextResponse.json({ error: "Cloud sync is not configured yet.", code: "NOT_CONFIGURED" }, { status: 501 });
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_SYNC_BYTES) {
    return NextResponse.json({ error: "Workspace snapshot exceeds the 1 MB sync limit." }, { status: 413 });
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ACCESS_COOKIE)?.value || "";
  const user = await fetchSupabaseUser(token);
  if (!user) {
    return NextResponse.json({ error: "Sign in to sync your projects to the cloud.", code: "UNAUTHORIZED" }, { status: 401 });
  }

  let body: { project?: { title?: string; genre?: string; creatorHandle?: string; description?: string; characters?: unknown[] } } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const proj = body.project;
  if (!proj || typeof proj.title !== "string" || !proj.title.trim()) {
    return NextResponse.json({ error: "Project title is required." }, { status: 400 });
  }

  try {
    const res = await fetch(`${sb.url}/rest/v1/projects`, {
      method: "POST",
      headers: {
        apikey: sb.anonKey,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        owner_id: user.id,
        title: proj.title.trim().slice(0, 140),
        genre: typeof proj.genre === "string" ? proj.genre.slice(0, 80) : "",
        creator_handle: typeof proj.creatorHandle === "string" ? proj.creatorHandle.slice(0, 80) : "",
        description: typeof proj.description === "string" ? proj.description.slice(0, 1000) : "",
        characters_json: Array.isArray(proj.characters) ? proj.characters : [],
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ error: "Cloud save failed. Verify supabase/schema.sql was run." }, { status: 502 });
    }
    const saved = await res.json();
    return NextResponse.json({ ok: true, saved });
  } catch {
    return NextResponse.json({ error: "Cloud sync temporarily unavailable." }, { status: 503 });
  }
}
