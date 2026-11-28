"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Loader2,
  MessageSquarePlus,
  Quote,
  Send,
  Star,
  UserRound,
  Users,
} from "lucide-react";
import { readJson } from "@/lib/http";
import { isValidHandle, normalizeHandle } from "@/lib/tiktok";
import { RANK_BY_KEY, type RankKey } from "@/lib/pricing";
import type { Review, ReviewSummary } from "@/lib/feedback";
import Reveal from "./Reveal";
import TikTokAvatar from "./TikTokAvatar";

// ─── Completed orders (= the original Recent Clients list) ──────────────────

type Client = {
  username: string;
  /** TikTok profile photo. null when the client has none (renders black). */
  avatar: string | null;
  currentRank: RankKey;
  currentStars: number;
  desiredRank: RankKey;
  desiredStars: number;
  completed: string;
  note: string;
};

const CLIENTS: Client[] = [
  { username: "kai_mobile", avatar: null, currentRank: "legend", currentStars: 12, desiredRank: "mythic", desiredStars: 8, completed: "Dec 22, 2025", note: "Fast pilot, updated me every game." },
  { username: "gusion.main", avatar: null, currentRank: "epic", currentStars: 3, desiredRank: "legend", desiredStars: 15, completed: "Dec 21, 2025", note: "Hero spam on Gusion — clean win rate." },
  { username: "lunoxity", avatar: null, currentRank: "mythic", currentStars: 4, desiredRank: "honor", desiredStars: 30, completed: "Dec 21, 2025", note: "Super smooth, no stress." },
  { username: "bea_mlbb", avatar: null, currentRank: "honor", currentStars: 28, desiredRank: "glory", desiredStars: 55, completed: "Dec 20, 2025", note: "Worth every peso. Legit!" },
  { username: "tzy_23", avatar: null, currentRank: "epic", currentStars: 0, desiredRank: "epic", desiredStars: 25, completed: "Dec 20, 2025", note: "First time client, will return." },
  { username: "phantom.jg", avatar: null, currentRank: "legend", currentStars: 22, desiredRank: "mythic", desiredStars: 20, completed: "Dec 19, 2025", note: "Very professional updates." },
  { username: "cecilion_king", avatar: null, currentRank: "glory", currentStars: 60, desiredRank: "immortal", desiredStars: 102, completed: "Dec 19, 2025", note: "Hit Immortal before the season ended." },
  { username: "notyourgirl", avatar: null, currentRank: "mythic", currentStars: 1, desiredRank: "mythic", desiredStars: 24, completed: "Dec 18, 2025", note: "Fast transaction as promised." },
  { username: "juan.pilot", avatar: null, currentRank: "legend", currentStars: 5, desiredRank: "honor", desiredStars: 27, completed: "Dec 18, 2025", note: "Sulit! Thank you boss." },
  { username: "miya_gold", avatar: null, currentRank: "epic", currentStars: 14, desiredRank: "legend", desiredStars: 20, completed: "Dec 17, 2025", note: "Ordered twice in one week." },
  { username: "selena.gf", avatar: null, currentRank: "honor", currentStars: 40, desiredRank: "glory", desiredStars: 62, completed: "Dec 17, 2025", note: "Clean and secured account." },
  { username: "daddy_ml", avatar: null, currentRank: "mythic", currentStars: 18, desiredRank: "honor", desiredStars: 33, completed: "Dec 16, 2025", note: "Trusted since 2023." },
  { username: "snowieee", avatar: null, currentRank: "legend", currentStars: 0, desiredRank: "mythic", desiredStars: 12, completed: "Dec 16, 2025", note: "Christmas promo vibes 🎄" },
  { username: "hazard_ph", avatar: null, currentRank: "glory", currentStars: 52, desiredRank: "immortal", desiredStars: 110, completed: "Dec 15, 2025", note: "Immortal push done in 2 days." },
  { username: "kimmy.bomb", avatar: null, currentRank: "epic", currentStars: 8, desiredRank: "epic", desiredStars: 25, completed: "Dec 15, 2025", note: "Very accommodating pilot." },
  { username: "gloo.wall", avatar: null, currentRank: "mythic", currentStars: 23, desiredRank: "honor", desiredStars: 45, completed: "Dec 14, 2025", note: "Secured account promise is real." },
  { username: "aldous_one", avatar: null, currentRank: "legend", currentStars: 18, desiredRank: "mythic", desiredStars: 22, completed: "Dec 14, 2025", note: "Quick confirmation on TikTok." },
  { username: "floryn.heal", avatar: null, currentRank: "honor", currentStars: 25, desiredRank: "glory", desiredStars: 50, completed: "Dec 13, 2025", note: "Nice and easy transaction." },
  { username: "chou.flick", avatar: null, currentRank: "mythic", currentStars: 10, desiredRank: "glory", desiredStars: 58, completed: "Dec 13, 2025", note: "Hero spam on Chou, perfect." },
  { username: "estes.main", avatar: null, currentRank: "epic", currentStars: 0, desiredRank: "legend", desiredStars: 25, completed: "Dec 12, 2025", note: "Smooth from Epic to Legend." },
];

const PER_PAGE = 5;

type Filter = "all" | 1 | 2 | 3 | 4 | 5;

const REVIEWS_PER_PAGE = 5;
const COMMENT_MIN = 10;
const COMMENT_MAX = 400;
const STARS: (1 | 2 | 3 | 4 | 5)[] = [5, 4, 3, 2, 1];

const EMPTY_SUMMARY: ReviewSummary = {
  count: 0,
  average: 0,
  breakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
};

function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Date.now() - then;
  const day = 86_400_000;
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < day) return `${Math.floor(diff / 3_600_000)}h ago`;
  if (diff < day * 30) return `${Math.floor(diff / day)}d ago`;
  return new Date(then).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Five star glyphs, `value` filled out of 5. */
function StarRow({
  value,
  size = "sm",
  className = "",
}: {
  value: number;
  size?: "xs" | "sm" | "md";
  className?: string;
}) {
  const cls =
    size === "md" ? "h-5 w-5" : size === "xs" ? "h-3 w-3" : "h-3.5 w-3.5";
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${cls} ${star <= Math.round(value)
              ? "fill-xmas-gold text-xmas-gold"
              : "fill-white/10 text-white/25"
            }`}
        />
      ))}
    </span>
  );
}

type HandleCheck = {
  status: "idle" | "checking" | "verified" | "invalid";
  /** Canonical handle TikTok returned, when verified. */
  resolved: string | null;
  displayName: string | null;
  message: string;
};

const IDLE_CHECK: HandleCheck = {
  status: "idle",
  resolved: null,
  displayName: null,
  message: "",
};

export default function RecentClients() {
  // ---- Completed orders pagination (original behaviour) --------------------
  const [page, setPage] = useState(0);
  const pages = Math.ceil(CLIENTS.length / PER_PAGE);
  const visibleClients = CLIENTS.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);

  // ---- Reviews list -------------------------------------------------------
  const [reviews, setReviews] = useState<Review[]>([]);
  const [summary, setSummary] = useState<ReviewSummary>(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");

  // ---- Reviews pagination (the feedback panel below the list) -------------
  const [reviewPage, setReviewPage] = useState(0);

  // ---- Review form --------------------------------------------------------
  const [handle, setHandle] = useState("");
  const [check, setCheck] = useState<HandleCheck>(IDLE_CHECK);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [formError, setFormError] = useState("");
  const [formField, setFormField] = useState<"" | "handle" | "rating" | "comment">("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<Review | null>(null);

  const applyData = useCallback((data: { reviews?: Review[]; summary?: ReviewSummary }) => {
    if (Array.isArray(data.reviews)) setReviews(data.reviews);
    if (data.summary) setSummary(data.summary);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/reviews", { cache: "no-store" });
        const result = await readJson<{ reviews?: Review[]; summary?: ReviewSummary }>(res);
        if (!cancelled && result.ok) applyData(result.data);
      } catch {
        // Leave the section empty; the page still works.
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applyData]);

  // ---- TikTok username verification --------------------------------------
  const typedHandle = normalizeHandle(handle);

  const verifyHandle = useCallback(async (raw: string) => {
    const h = normalizeHandle(raw);
    if (!h) {
      setCheck(IDLE_CHECK);
      return;
    }
    if (!isValidHandle(h)) {
      setCheck({
        status: "invalid",
        resolved: null,
        displayName: null,
        message: "Use letters, numbers, _ and . — 2 to 24 characters.",
      });
      return;
    }

    setCheck({ status: "checking", resolved: null, displayName: null, message: "" });
    try {
      const res = await fetch(`/api/tiktok?handle=${encodeURIComponent(h)}`, {
        cache: "no-store",
      });
      const result = await readJson<{
        handle?: string;
        displayName?: string | null;
        source?: string;
      }>(res);

      if (!result.ok) {
        setCheck({
          status: "invalid",
          resolved: null,
          displayName: null,
          message: result.error,
        });
        return;
      }

      const profile = result.data;
      if (profile.source === "unverified") {
        setCheck({
          status: "invalid",
          resolved: null,
          displayName: null,
          message: `We couldn't find @${h} on TikTok. Check the spelling and try again.`,
        });
        return;
      }

      setCheck({
        status: "verified",
        resolved: profile.handle || h,
        displayName: profile.displayName ?? null,
        message: `@${profile.handle || h} verified on TikTok${profile.displayName ? ` · ${profile.displayName}` : ""
          }`,
      });
    } catch {
      setCheck({
        status: "invalid",
        resolved: null,
        displayName: null,
        message: "Couldn't reach TikTok to verify your username. Please try again.",
      });
    }
  }, []);

  // Debounce so we don't hit TikTok on every keystroke.
  useEffect(() => {
    if (!typedHandle) {
      setCheck(IDLE_CHECK);
      return;
    }
    const id = setTimeout(() => verifyHandle(typedHandle), 650);
    return () => clearTimeout(id);
  }, [typedHandle, verifyHandle]);

  const handleVerified = check.status === "verified";
  const canSubmit =
    handleVerified &&
    rating >= 1 &&
    comment.trim().length >= COMMENT_MIN &&
    comment.trim().length <= COMMENT_MAX &&
    !submitting;

  async function submit() {
    setFormError("");
    setFormField("");

    if (!handleVerified) {
      setFormField("handle");
      setFormError("Verify your TikTok username first — it must exist on TikTok.");
      return;
    }
    if (rating < 1) {
      setFormField("rating");
      setFormError("Choose a star rating from 1 to 5.");
      return;
    }
    const trimmed = comment.trim();
    if (!trimmed) {
      setFormField("comment");
      setFormError("Please write a comment before submitting.");
      return;
    }
    if (trimmed.length < COMMENT_MIN) {
      setFormField("comment");
      setFormError(`Your comment is too short — at least ${COMMENT_MIN} characters.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          handle: check.resolved || typedHandle,
          rating,
          comment: trimmed,
        }),
      });
      const result = await readJson<{
        review?: Review;
        reviews?: Review[];
        summary?: ReviewSummary;
        error?: string;
        field?: "handle" | "rating" | "comment";
      }>(res);

      if (!result.ok) {
        setFormError(result.error);
        return;
      }

      applyData(result.data);
      setSubmitted(result.data.review ?? null);
      // Reset the form; the new review now appears in the list.
      setHandle("");
      setCheck(IDLE_CHECK);
      setRating(0);
      setComment("");
      setFilter("all");
      setReviewPage(0);
    } catch {
      setFormError("Network problem. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  // ---- Filter + pagination ------------------------------------------------
  const filtered = useMemo(
    () => (filter === "all" ? reviews : reviews.filter((r) => r.rating === filter)),
    [reviews, filter],
  );
  const reviewPages = Math.max(1, Math.ceil(filtered.length / REVIEWS_PER_PAGE));
  const safePage = Math.min(reviewPage, reviewPages - 1);
  const visible = filtered.slice(
    safePage * REVIEWS_PER_PAGE,
    safePage * REVIEWS_PER_PAGE + REVIEWS_PER_PAGE,
  );

  function pickFilter(next: Filter) {
    setFilter(next);
    setReviewPage(0);
  }

  const filterLabel =
    filter === "all" ? "All reviews" : `${filter} star${filter === 1 ? "" : "s"}`;

  return (
    <section id="clients" className="relative px-3 py-8 sm:px-5">
      <div className="mx-auto max-w-4xl">
        <Reveal className="mb-4 text-center">
          <span className="pill">
            <Users className="h-3.5 w-3.5 text-xmas-red" aria-hidden="true" />
            Recent Clients
          </span>
          <h2 className="heading-claus mt-2 text-2xl sm:text-4xl">Recent Clients</h2>
          <p className="mt-1 text-sm font-bold uppercase tracking-[0.16em] text-xmas-gold">
            Orders Completed
          </p>
          <p className="mx-auto mt-1 max-w-lg text-sm font-bold text-white/55">
            Clients who completed Pilot Service orders — shown only when they chose
            Show Identity after a confirmed payment. Star ratings and feedback are
            reviewed below the list.
          </p>
        </Reveal>

        {/* ================= 1. COMPLETED ORDERS (unchanged) ================= */}
        <Reveal className="card-xmas p-3 pt-7 sm:p-5 sm:pt-8" delay={1}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="font-display text-sm font-extrabold text-white/70">
              Page {page + 1} of {pages}
            </p>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                aria-label="Previous clients"
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-white/5 text-white/70 transition hover:bg-white/10 disabled:opacity-30"
              >
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}
                disabled={page === pages - 1}
                aria-label="Next clients"
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-white/5 text-white/70 transition hover:bg-white/10 disabled:opacity-30"
              >
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <ul className="space-y-2">
            {visibleClients.map((client) => {
              const from = RANK_BY_KEY[client.currentRank];
              const to = RANK_BY_KEY[client.desiredRank];
              return (
                <li
                  key={client.username}
                  className="tile flex items-center gap-3 p-2.5"
                >
                  <span className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border border-white/20 bg-black sm:h-12 sm:w-12">
                    {client.avatar ? (
                      <Image
                        src={client.avatar}
                        alt={`${client.username} TikTok profile`}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    ) : (
                      <UserRound className="h-5 w-5 text-white/30" aria-hidden="true" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-extrabold text-white">
                      @{client.username}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1 text-[11px] font-bold">
                      <span className="inline-flex items-center gap-1 rounded-full border border-xmas-red/30 bg-xmas-red/15 px-2 py-0.5 text-xmas-red">
                        <Star className="h-2.5 w-2.5" aria-hidden="true" />
                        {from.short} {client.currentStars}
                      </span>
                      <span className="text-white/25">→</span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-xmas-green/30 bg-xmas-green/15 px-2 py-0.5 text-xmas-green-light">
                        <Star className="h-2.5 w-2.5" aria-hidden="true" />
                        {to.short} {client.desiredStars}
                      </span>
                    </div>
                    <p className="mt-1 hidden truncate items-center gap-1 text-[11px] font-semibold italic text-white/40 sm:flex">
                      <Quote className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                      {client.note}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="inline-flex items-center gap-1 rounded-full border border-xmas-green/35 bg-xmas-green/20 px-2 py-0.5 text-[10px] font-extrabold uppercase text-xmas-green-light">
                      <BadgeCheck className="h-2.5 w-2.5" aria-hidden="true" />
                      Done
                    </span>
                    <span className="mt-1 block text-[10px] font-bold text-white/35">
                      {client.completed}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          <p className="mt-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-center text-[11px] font-bold text-white/40">
            Showing {CLIENTS.length} recent completed orders. Identities are only
            displayed after a confirmed payment.
          </p>
        </Reveal>

        {/* ============ 2. STAR RATINGS & FEEDBACK (below the list) ============ */}
        <Reveal className="mb-4 mt-8 text-center">
          <span className="pill">
            <Star className="h-3.5 w-3.5 fill-xmas-gold text-xmas-gold" aria-hidden="true" />
            Client Ratings
          </span>
          <h3 className="heading-claus mt-2 text-xl sm:text-3xl">Star Ratings &amp; Feedback</h3>
          <p className="mt-1 text-sm font-bold uppercase tracking-[0.16em] text-xmas-gold">
            What Our Clients Say
          </p>
          <p className="mx-auto mt-1 max-w-lg text-sm font-bold text-white/55">
            Real clients rate the service and leave a comment. Your TikTok username
            is verified before your feedback is posted.
          </p>
        </Reveal>

        {/* ---------- Rating summary + star filter ---------- */}
        <Reveal className="card-xmas p-3 pt-7 sm:p-5 sm:pt-8" delay={1}>
          <div className="grid gap-3 sm:grid-cols-[auto_1fr] sm:items-center">
            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 px-4 py-3">
              <div className="text-center">
                <p className="font-display text-4xl font-extrabold leading-none text-white">
                  {summary.average ? summary.average.toFixed(1) : "—"}
                </p>
                <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-white/40">
                  out of 5
                </p>
              </div>
              <div className="border-l border-white/10 pl-3">
                <StarRow value={summary.average} size="md" />
                <p className="mt-1 text-[11px] font-bold text-white/50">
                  {summary.count} review{summary.count === 1 ? "" : "s"}
                </p>
              </div>
            </div>

            <div className="space-y-1">
              {STARS.map((star) => {
                const count = summary.breakdown[star] ?? 0;
                const pct = summary.count ? Math.round((count / summary.count) * 100) : 0;
                const active = filter === star;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => pickFilter(active ? "all" : star)}
                    aria-pressed={active}
                    aria-label={`Show ${star} star reviews`}
                    className={`flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left transition ${active ? "bg-xmas-gold/20 ring-1 ring-xmas-gold/60" : "hover:bg-white/5"
                      }`}
                  >
                    <span className="w-10 shrink-0 text-[11px] font-extrabold text-xmas-gold">
                      {star}★
                    </span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                      <span
                        className="block h-full rounded-full bg-gradient-to-r from-xmas-gold to-xmas-red"
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                    <span className="w-8 shrink-0 text-right text-[11px] font-bold tabular-nums text-white/50">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* ---------- Review list ---------- */}
        <Reveal className="card-xmas mt-3 p-3 pt-4 sm:p-5 sm:pt-5" delay={2}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => pickFilter("all")}
                aria-pressed={filter === "all"}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-extrabold transition ${filter === "all"
                    ? "border-white/50 bg-white/15 text-white"
                    : "border-white/15 bg-white/5 text-white/60 hover:bg-white/10"
                  }`}
              >
                All ({reviews.length})
              </button>
              {STARS.map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => pickFilter(star)}
                  aria-pressed={filter === star}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-extrabold transition ${filter === star
                      ? "border-xmas-gold/70 bg-xmas-gold/20 text-white"
                      : "border-white/15 bg-white/5 text-white/60 hover:bg-white/10"
                    }`}
                >
                  {star}
                  <Star className="h-3 w-3 fill-xmas-gold text-xmas-gold" aria-hidden="true" />
                  <span className="tabular-nums text-white/45">
                    {summary.breakdown[star] ?? 0}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-white/45">{filterLabel}</span>
              <button
                type="button"
                onClick={() => setPage(Math.max(0, safePage - 1))}
                disabled={safePage === 0}
                aria-label="Previous reviews"
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-white/5 text-white/70 transition hover:bg-white/10 disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setPage(Math.min(pages - 1, safePage + 1))}
                disabled={safePage >= pages - 1}
                aria-label="Next reviews"
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-white/5 text-white/70 transition hover:bg-white/10 disabled:opacity-30"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm font-bold text-white/50">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Loading reviews…
            </div>
          ) : visible.length === 0 ? (
            <p className="py-8 text-center text-sm font-bold text-white/50">
              No {filter === "all" ? "" : `${filter}-star `}reviews yet.
              {filter !== "all" && (
                <button
                  type="button"
                  onClick={() => pickFilter("all")}
                  className="ml-1 underline"
                >
                  Show all
                </button>
              )}
            </p>
          ) : (
            <ul className="space-y-2">
              {visible.map((review) => (
                <li key={review.id} className="tile p-3">
                  <div className="flex items-start gap-3">
                    {/* Demo seeds aren't real accounts — show initials instead of
                        requesting a TikTok avatar that would 404. */}
                    {review.seed ? (
                      <span
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 bg-white/5 font-display text-sm font-extrabold uppercase text-xmas-green-light"
                        aria-hidden="true"
                      >
                        {review.handle.slice(0, 2)}
                      </span>
                    ) : (
                      <TikTokAvatar username={review.handle} size={44} showRing={false} />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p className="truncate font-display text-sm font-extrabold text-white">
                          @{review.handle}
                        </p>
                        <span className="inline-flex items-center gap-1 rounded-full border border-xmas-green/35 bg-xmas-green/15 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-xmas-green-light">
                          <BadgeCheck className="h-2.5 w-2.5" aria-hidden="true" />
                          TikTok
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <StarRow value={review.rating} size="sm" />
                        <span className="text-[10px] font-extrabold text-xmas-gold">
                          {review.rating}.0
                        </span>
                        <span className="text-[10px] font-bold text-white/35">
                          {timeAgo(review.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-2 flex gap-1.5 text-[12px] font-semibold leading-snug text-white/70 sm:text-[13px]">
                    <Quote className="mt-0.5 h-3 w-3 shrink-0 text-white/25" aria-hidden="true" />
                    {review.comment}
                  </p>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-center text-[11px] font-bold text-white/40">
            Showing {filterLabel.toLowerCase()} · page {safePage + 1} of {reviewPages} ·{" "}
            {filtered.length} review{filtered.length === 1 ? "" : "s"}
          </p>
        </Reveal>

        {/* ---------- Leave a review ---------- */}
        <Reveal className="card-xmas mt-3 p-4 pt-7 sm:p-6 sm:pt-8" delay={3}>
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-xmas-gold/50 bg-xmas-gold/15">
              <MessageSquarePlus className="h-4 w-4 text-xmas-gold" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-lg font-extrabold text-white">
                Rate us &amp; leave feedback
              </h3>
              <p className="text-[11px] font-bold text-white/50">
                Verify your TikTok username, then add your stars and comment.
              </p>
            </div>
          </div>

          {submitted ? (
            <div className="mt-3 rounded-2xl border-2 border-xmas-green/40 bg-xmas-green/10 p-4 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-xmas-green-light" aria-hidden="true" />
              <p className="mt-1 font-display text-sm font-extrabold text-white">
                Thank you, @{submitted.handle}!
              </p>
              <div className="mt-1 flex justify-center">
                <StarRow value={submitted.rating} size="sm" />
              </div>
              <p className="mx-auto mt-1 max-w-sm text-[12px] font-semibold text-white/60">
                Your feedback is now in the list above.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(null)}
                className="mt-2 text-[11px] font-extrabold text-xmas-green-light underline"
              >
                Leave another review
              </button>
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              {/* Step 1 — TikTok username */}
              <div>
                <label htmlFor="reviewHandle" className="label-xmas">
                  Step 1 · TikTok Username{" "}
                  <span className="text-xmas-red">(Required)</span>
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      id="reviewHandle"
                      type="text"
                      autoComplete="off"
                      value={handle}
                      onChange={(e) => {
                        setHandle(e.target.value);
                        setFormField("");
                        setFormError("");
                      }}
                      onBlur={() => verifyHandle(handle)}
                      placeholder="@yourusername"
                      aria-invalid={check.status === "invalid"}
                      aria-describedby="reviewHandleStatus"
                      className={`field pr-10 ${check.status === "invalid" ? "border-xmas-red/70" : ""
                        }`}
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                      {check.status === "checking" && (
                        <Loader2 className="h-4 w-4 animate-spin text-white/60" aria-hidden="true" />
                      )}
                      {check.status === "verified" && (
                        <CheckCircle2 className="h-4 w-4 text-xmas-green-light" aria-hidden="true" />
                      )}
                      {check.status === "invalid" && (
                        <span className="text-sm font-extrabold text-xmas-red">!</span>
                      )}
                    </span>
                  </div>
                  <TikTokAvatar
                    username={check.status === "verified" ? check.resolved || typedHandle : ""}
                    size={44}
                    showRing={false}
                  />
                </div>
                <p
                  id="reviewHandleStatus"
                  aria-live="polite"
                  className={`mt-1 flex items-center gap-1 text-[11px] font-bold ${check.status === "verified"
                      ? "text-xmas-green-light"
                      : check.status === "invalid"
                        ? "text-xmas-red"
                        : "text-white/45"
                    }`}
                >
                  {check.status === "verified" && <BadgeCheck className="h-3 w-3" aria-hidden="true" />}
                  {check.status === "checking"
                    ? "Checking this username on TikTok…"
                    : check.status === "idle"
                      ? "We check the username on TikTok before you can post."
                      : check.message}
                </p>
              </div>

              {/* Step 2 — Star rating (locked until verified) */}
              <fieldset
                disabled={!handleVerified}
                className={`transition ${handleVerified ? "" : "opacity-50"}`}
              >
                <legend className="label-xmas">
                  Step 2 · Star Rating <span className="text-xmas-red">(Required)</span>
                </legend>
                <div
                  className="mt-1 flex items-center gap-2"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const filled = star <= (hoverRating || rating);
                      return (
                        <button
                          key={star}
                          type="button"
                          role="radio"
                          aria-checked={rating === star}
                          aria-label={`${star} star${star === 1 ? "" : "s"}`}
                          onClick={() => {
                            setRating(star);
                            setFormField("");
                            setFormError("");
                          }}
                          onMouseEnter={() => setHoverRating(star)}
                          onFocus={() => setHoverRating(star)}
                          onBlur={() => setHoverRating(0)}
                          className="rounded-md p-0.5 transition hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-xmas-gold"
                        >
                          <Star
                            className={`h-8 w-8 transition ${filled
                                ? "fill-xmas-gold text-xmas-gold drop-shadow-[0_2px_6px_rgba(255,196,94,0.45)]"
                                : "fill-white/10 text-white/30"
                              }`}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-xs font-extrabold text-xmas-gold">
                    {rating ? `${rating}.0 / 5` : handleVerified ? "Tap a star" : "Verify first"}
                  </span>
                </div>
              </fieldset>

              {/* Step 3 — Comment (required) */}
              <fieldset
                disabled={!handleVerified}
                className={`transition ${handleVerified ? "" : "opacity-50"}`}
              >
                <legend className="label-xmas">
                  Step 3 · Your Comment <span className="text-xmas-red">(Required)</span>
                </legend>
                <textarea
                  id="reviewComment"
                  value={comment}
                  onChange={(e) => {
                    setComment(e.target.value.slice(0, COMMENT_MAX));
                    setFormField("");
                    setFormError("");
                  }}
                  rows={3}
                  maxLength={COMMENT_MAX}
                  aria-invalid={formField === "comment"}
                  placeholder="How was the pilot? Speed, updates, account safety…"
                  className="field mt-1 resize-none"
                />
                <p className="mt-1 flex items-center justify-between gap-2 text-[11px] font-bold">
                  <span className="text-white/45">Minimum {COMMENT_MIN} characters.</span>
                  <span
                    className={
                      comment.trim().length < COMMENT_MIN
                        ? "text-white/35"
                        : "text-xmas-green-light"
                    }
                  >
                    {comment.trim().length}/{COMMENT_MAX}
                  </span>
                </p>
              </fieldset>

              {formError && (
                <p
                  role="alert"
                  className="rounded-xl border border-xmas-red/50 bg-xmas-red/15 px-3 py-2 text-[12px] font-extrabold text-white"
                >
                  {formError}
                </p>
              )}

              <button
                type="button"
                onClick={submit}
                disabled={!canSubmit}
                className="btn-primary text-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Posting feedback…
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Post my feedback
                  </>
                )}
              </button>

              <p className="text-center text-[11px] font-bold text-white/35">
                One review per TikTok account. Your rating and comment are public;
                your account is only verified, never logged in.
              </p>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
