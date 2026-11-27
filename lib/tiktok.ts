/**
 * TikTok profile integration — real handle, display name and profile photo.
 *
 * How it works (all verified against the live account):
 *
 *   1. TikTok oEmbed  ─ https://www.tiktok.com/oembed?url=<profile url>
 *      Returns the canonical handle + display name. No API key.
 *      Its bot protection is flaky from datacenter IPs, so we fall back to…
 *
 *   2. The official profile embed ─ https://www.tiktok.com/embed/@handle
 *      The HTML contains the account's JSON, including the avatar:
 *        "avatarThumb": "https://p16-common-sign.tiktokcdn.com/tos-alisg-avt-…?x-expires=…&x-signature=…"
 *
 *   3. The avatar CDN rejects requests without that signed query string, and
 *      rejects direct <img> hot-links from other origins. So the image is
 *      streamed through our own route (/api/tiktok/avatar) which keeps the
 *      signature intact and re-serves the bytes same-origin.
 *
 * Nothing is stored on disk; the photo always reflects the live account.
 */

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

export type TikTokProfile = {
  handle: string;
  displayName: string | null;
  profileUrl: string;
  avatarUrl: string | null;
  source: "embed" | "oembed" | "unverified";
  error?: string;
};

export function normalizeHandle(raw: string): string {
  return raw
    .trim()
    .replace(/^@+/, "")
    .replace(/[^A-Za-z0-9_.]/g, "")
    .slice(0, 24);
}

export function isValidHandle(handle: string): boolean {
  return /^[A-Za-z0-9_.]{2,24}$/.test(handle);
}

export function profileUrlFor(handle: string): string {
  return `https://www.tiktok.com/@${handle}`;
}

/**
 * Same-origin URL the browser should use for the photo. The `u` param lets the
 * route re-verify which handle the picture belongs to.
 */
export function avatarPathFor(handle: string, bust = ""): string {
  const q = `handle=${encodeURIComponent(handle)}${bust ? `&v=${bust}` : ""}`;
  return `/api/tiktok/avatar?${q}`;
}

type EmbedScrape = {
  handle: string | null;
  nickname: string | null;
  avatar: string | null;
};

function unescapeJsonUrl(value: string): string {
  return value
    .replace(/\\u002F/gi, "/")
    .replace(/\\\//g, "/")
    .replace(/&amp;/g, "&");
}

/** Pull the account details out of TikTok's profile embed HTML. */
export async function scrapeEmbed(handle: string): Promise<EmbedScrape> {
  const empty: EmbedScrape = { handle: null, nickname: null, avatar: null };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(
      `https://www.tiktok.com/embed/@${handle}?lang=en`,
      {
        signal: controller.signal,
        headers: {
          "user-agent": BROWSER_UA,
          "accept-language": "en-US,en;q=0.9",
          accept: "text/html,application/xhtml+xml",
        },
        cache: "no-store",
      },
    );
    clearTimeout(timer);
    if (!res.ok) return empty;

    const html = await res.text();

    const nickname = html.match(/"nickname":"([^"]{1,80})"/)?.[1] ?? null;
    const uniqueId =
      html.match(/"uniqueId":"([^"]{1,40})"/)?.[1] ??
      html.match(/"author_unique_id":"([^"]{1,40})"/)?.[1] ??
      null;

    // Signed avatar URL — must keep the whole query string.
    const rawAvatar =
      html.match(
        /(https:\/\/p\d+-common-sign\.tiktokcdn\.com\/tos-alisg-avt[^"\\ ]+)/i,
      )?.[1] ??
      html.match(/"avatarThumb":"([^"]+)"/)?.[1] ??
      null;

    return {
      handle: uniqueId ? normalizeHandle(unescapeJsonUrl(uniqueId)) : null,
      nickname: nickname ? unescapeJsonUrl(nickname) : null,
      avatar: rawAvatar ? unescapeJsonUrl(rawAvatar) : null,
    };
  } catch {
    return empty;
  }
}

/** Resolve a handle, caching the (short-lived) signed URL in memory. */
type CacheEntry = { profile: TikTokProfile; expires: number };
const cache = new Map<string, CacheEntry>();
const TTL_MS = 10 * 60 * 1000;

export async function resolveProfile(rawHandle: string): Promise<TikTokProfile> {
  const handle = normalizeHandle(rawHandle);
  const base: TikTokProfile = {
    handle,
    displayName: null,
    profileUrl: profileUrlFor(handle),
    avatarUrl: null,
    source: "unverified",
  };

  if (!isValidHandle(handle)) {
    return { ...base, error: "That doesn't look like a TikTok username." };
  }

  const cached = cache.get(handle.toLowerCase());
  if (cached && cached.expires > Date.now()) return cached.profile;

  const scraped = await scrapeEmbed(handle);

  let profile: TikTokProfile = {
    handle: scraped.handle || handle,
    displayName: scraped.nickname,
    profileUrl: profileUrlFor(scraped.handle || handle),
    avatarUrl: scraped.avatar ? avatarPathFor(scraped.handle || handle) : null,
    source: scraped.avatar ? "embed" : "unverified",
  };

  // oEmbed fallback — validates the handle even if the embed is blocked.
  if (!profile.avatarUrl) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      const res = await fetch(
        `https://www.tiktok.com/oembed?url=${encodeURIComponent(
          profileUrlFor(handle),
        )}`,
        {
          signal: controller.signal,
          headers: { "user-agent": BROWSER_UA },
          cache: "no-store",
        },
      );
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as {
          author_name?: string;
          author_unique_id?: string;
        };
        const canonical = data.author_unique_id
          ? normalizeHandle(data.author_unique_id)
          : handle;
        profile = {
          ...profile,
          handle: canonical,
          displayName: data.author_name || profile.displayName,
          profileUrl: profileUrlFor(canonical),
          source: "oembed",
        };
      }
    } catch {
      // Fall through with the unverified profile.
    }
  }

  if (profile.source === "unverified") {
    profile.error = "TikTok didn't return this profile — check the username.";
  }

  cache.set(handle.toLowerCase(), { profile, expires: Date.now() + TTL_MS });
  return profile;
}

/** Stream the avatar bytes. Keeps the CDN's signature, re-serves same-origin. */
export async function fetchAvatar(
  handle: string,
): Promise<{ body: ArrayBuffer; contentType: string } | null> {
  const scraped = await scrapeEmbed(handle);
  if (!scraped.avatar) return null;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(scraped.avatar, {
      signal: controller.signal,
      headers: {
        "user-agent": BROWSER_UA,
        referer: "https://www.tiktok.com/",
        accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        "sec-fetch-dest": "image",
        "sec-fetch-mode": "no-cors",
        "sec-fetch-site": "cross-site",
      },
      cache: "no-store",
    });
    clearTimeout(timer);

    const type = res.headers.get("content-type") || "";
    if (!res.ok || !type.startsWith("image/")) return null;

    const body = await res.arrayBuffer();
    if (body.byteLength < 200) return null;
    return { body, contentType: type };
  } catch {
    return null;
  }
}
