"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, UserRound } from "lucide-react";
import { avatarPathFor, isValidHandle, normalizeHandle } from "@/lib/tiktok";

/** The hub's own account has a bundled 768px photo for maximum sharpness. */
const OWN_HANDLE = "dakilangbangus";
function localPhotoFor(handle: string): string | null {
  return handle.toLowerCase() === OWN_HANDLE
    ? "/images/tiktok-avatar.jpg"
    : null;
}

type State = {
  status: "idle" | "loading" | "ready" | "error";
  handle: string;
  displayName: string | null;
  avatarUrl: string | null;
};

/**
 * Shows a TikTok account's real profile photo.
 *
 * The photo is always the account's live one: the browser asks
 * /api/tiktok/avatar?handle=…, our server fetches it from TikTok with the
 * signed URL and streams the bytes back. No iframe, no CORS problem.
 *
 * A file at public/images/tiktok-avatar.jpg (if you add one) is used first so
 * loading is instant, with the live photo as the automatic fallback.
 */
export default function TikTokAvatar({
  username,
  size = 96,
  className = "",
  showRing = true,
}: {
  username: string;
  size?: number;
  className?: string;
  showRing?: boolean;
}) {
  const typed = normalizeHandle(username ?? "");
  const [state, setState] = useState<State>({
    status: "idle",
    handle: typed,
    displayName: null,
    avatarUrl: null,
  });
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!isValidHandle(typed)) {
      setState({ status: "idle", handle: typed, displayName: null, avatarUrl: null });
      setSrc(null);
      return;
    }

    let cancelled = false;
    setState({ status: "loading", handle: typed, displayName: null, avatarUrl: null });

    // Prefer the bundled HD copy (public/images/tiktok-avatar.jpg) for the
    // hub's own account; otherwise stream the live photo through the proxy.
    setSrc(localPhotoFor(typed) ?? avatarPathFor(typed));

    // …then confirm the real handle + display name.
    fetch(`/api/tiktok?handle=${encodeURIComponent(typed)}`)
      .then((res) => res.json())
      .then((data: { handle?: string; displayName?: string | null; avatarUrl?: string | null; source?: string }) => {
        if (cancelled) return;
        const real = data.handle || typed;
        setState({
          status: data.source === "unverified" ? "error" : "ready",
          handle: real,
          displayName: data.displayName ?? null,
          avatarUrl: data.avatarUrl ?? null,
        });
        // Only adopt the live proxy when there is no bundled HD photo.
        if (data.avatarUrl && !localPhotoFor(real)) setSrc(data.avatarUrl);
      })
      .catch(() => {
        if (!cancelled) {
          setState({ status: "error", handle: typed, displayName: null, avatarUrl: null });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [typed]);

  const ring = showRing
    ? "border-2 border-white/35 shadow-[0_14px_34px_-16px_rgba(46,230,166,0.6)]"
    : "border border-white/20";

  if (!isValidHandle(typed)) {
    return (
      <div
        className={`grid shrink-0 place-items-center rounded-full bg-white/5 text-white/30 ${ring} ${className}`}
        style={{ width: size, height: size }}
      >
        <UserRound style={{ width: size * 0.42, height: size * 0.42 }} aria-hidden="true" />
      </div>
    );
  }

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-[#0b1a33] to-[#12294d] ${ring} ${className}`}
      style={{ width: size, height: size }}
      title={`@${state.handle} on TikTok`}
    >
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={`${state.handle} TikTok profile`}
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          onError={() =>
            setSrc((cur) =>
              cur === localPhotoFor(typed) ? avatarPathFor(typed) : null,
            )
          }
        />
      )}

      {/* Initials while loading / if TikTok is unreachable */}
      {!src && (
        <span
          className="absolute inset-0 grid place-items-center font-display font-extrabold uppercase text-xmas-green"
          style={{ fontSize: size * 0.32 }}
          aria-hidden="true"
        >
          {typed.slice(0, 2)}
        </span>
      )}

      {state.status === "ready" && (
        <span className="absolute bottom-0 right-0 grid h-[34%] w-[34%] place-items-center rounded-full border border-white/70 bg-[#050b1f] text-[#3FD8F0]">
          <BadgeCheck className="h-[74%] w-[74%]" aria-hidden="true" />
        </span>
      )}
    </div>
  );
}

/** The @handle line that belongs under the photo. */
export function TikTokHandleLabel({
  displayName,
  handle,
  className = "",
}: {
  displayName?: string | null;
  handle: string;
  className?: string;
}) {
  return (
    <span className={className}>
      {displayName && (
        <span className="block font-display text-base font-extrabold leading-tight text-white">
          {displayName}
        </span>
      )}
      <span className="block text-xs font-bold text-xmas-blue-light">@{handle}</span>
    </span>
  );
}
