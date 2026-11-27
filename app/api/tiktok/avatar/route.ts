import { fetchAvatar, isValidHandle, normalizeHandle } from "@/lib/tiktok";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/tiktok/avatar?handle=dakilangbangus
 *
 * Streams the account's real profile photo. TikTok's CDN only serves the image
 * with its signed query string and blocks cross-origin <img> hot-links, so we
 * fetch it server-side and re-serve the bytes from our own origin.
 */
export async function GET(request: Request) {
  const handle = normalizeHandle(
    new URL(request.url).searchParams.get("handle") ?? "",
  );

  if (!isValidHandle(handle)) {
    return new Response("Invalid handle", { status: 400 });
  }

  const avatar = await fetchAvatar(handle);
  if (!avatar) {
    return new Response("Avatar unavailable", { status: 404 });
  }

  return new Response(avatar.body, {
    status: 200,
    headers: {
      "content-type": avatar.contentType,
      // TikTok's signed URLs rotate, so keep this short.
      "cache-control": "public, max-age=600, s-maxage=1800, stale-while-revalidate=86400",
      "x-avatar-handle": handle,
    },
  });
}
