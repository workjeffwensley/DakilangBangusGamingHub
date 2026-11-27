import { NextResponse } from "next/server";
import { resolveProfile } from "@/lib/tiktok";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/tiktok?handle=dakilangbangus
 * → { handle, displayName, profileUrl, avatarUrl, source }
 *
 * `avatarUrl` is a same-origin path (/api/tiktok/avatar?handle=…) so the
 * browser can display TikTok's CDN image without being blocked.
 */
export async function GET(request: Request) {
  const handle = new URL(request.url).searchParams.get("handle") ?? "";
  if (!handle.trim()) {
    return NextResponse.json({ error: "Missing handle." }, { status: 400 });
  }

  const profile = await resolveProfile(handle);
  return NextResponse.json(profile, {
    headers: { "cache-control": "public, max-age=300, s-maxage=1800" },
  });
}
