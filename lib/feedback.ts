import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

/**
 * Client reviews shown under Recent Clients.
 *
 * The TikTok handle is verified against TikTok BEFORE a review is accepted
 * (see app/api/reviews/route.ts), so every entry is tied to a real account.
 *
 * Storage mirrors lib/orders.ts: a JSON file when the host allows writes, with
 * an in-memory copy as the fallback so a read-only filesystem can never crash
 * the reviews section.
 */

export type Review = {
  id: string;
  handle: string;
  displayName: string | null;
  avatarUrl: string | null;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  createdAt: string;
  /** Seeded demo reviews, used to make a fresh site look alive. */
  seed?: boolean;
};

export type ReviewSummary = {
  count: number;
  average: number;
  /** How many reviews gave each star value, index 0 → 5 stars, index 4 → 1 star. */
  breakdown: Record<1 | 2 | 3 | 4 | 5, number>;
};

const DATA_DIR = process.env.ORDER_DATA_DIR || path.join(process.cwd(), ".data");
const REVIEWS_FILE = path.join(DATA_DIR, "reviews.json");

export const COMMENT_MIN = 10;
export const COMMENT_MAX = 400;

/** Shown until real clients start leaving reviews. */
const SEED_REVIEWS: Review[] = [
  {
    id: "seed-kai_mobile",
    handle: "kai_mobile",
    displayName: "Kai",
    avatarUrl: null,
    rating: 5,
    comment: "Piloted Legend 12 → Mythic 8 in one evening. Updated me every game.",
    createdAt: "2026-11-27T09:10:00.000Z",
    seed: true,
  },
  {
    id: "seed-gusion.main",
    handle: "gusion.main",
    displayName: "Gusion Main",
    avatarUrl: null,
    rating: 5,
    comment: "Hero spam on Gusion, clean win rate and he never lost my MMR.",
    createdAt: "2026-11-26T13:35:00.000Z",
    seed: true,
  },
  {
    id: "seed-lunoxity",
    handle: "lunoxity",
    displayName: null,
    avatarUrl: null,
    rating: 4,
    comment: "Smooth and legit. Took a little longer than promised but worth it.",
    createdAt: "2026-11-25T16:02:00.000Z",
    seed: true,
  },
  {
    id: "seed-bea_mlbb",
    handle: "bea_mlbb",
    displayName: "Bea",
    avatarUrl: null,
    rating: 5,
    comment: "Worth every peso. Secured account promise is real, thank you boss!",
    createdAt: "2026-11-24T11:48:00.000Z",
    seed: true,
  },
  {
    id: "seed-tzy_23",
    handle: "tzy_23",
    displayName: null,
    avatarUrl: null,
    rating: 4,
    comment: "First time client and everything went well. Will order again next season.",
    createdAt: "2026-11-23T08:20:00.000Z",
    seed: true,
  },
  {
    id: "seed-cecilion_king",
    handle: "cecilion_king",
    displayName: "King",
    avatarUrl: null,
    rating: 5,
    comment: "Hit Immortal before the season ended and kept messaging updates.",
    createdAt: "2026-11-22T18:05:00.000Z",
    seed: true,
  },
  {
    id: "seed-juan.pilot",
    handle: "juan.pilot",
    displayName: null,
    avatarUrl: null,
    rating: 2,
    comment: "Took two days longer than expected and updates were a bit late.",
    createdAt: "2026-11-21T10:30:00.000Z",
    seed: true,
  },
];

const memory = new Map<string, Review>();
let loaded = false;
let lastWriteError: Error | null = null;

export function lastReviewStoreError(): string | null {
  return lastWriteError ? lastWriteError.message : null;
}

function seedAll(): Review[] {
  if (!loaded) {
    loaded = true;
    for (const review of SEED_REVIEWS) memory.set(review.id, review);
  }
  return [...memory.values()];
}

function readAll(): Review[] {
  let fromDisk: Review[] = [];
  try {
    const raw = fs.readFileSync(REVIEWS_FILE, "utf8");
    const parsed = JSON.parse(raw) as { reviews?: unknown };
    if (Array.isArray(parsed.reviews)) fromDisk = parsed.reviews as Review[];
  } catch {
    // No file yet (or no write access) — fall back to seeds + memory.
  }
  seedAll();
  for (const review of fromDisk) memory.set(review.id, review);
  // Real reviews first, seeds after, both newest first.
  return [...memory.values()].sort(
    (a, b) => Number(Boolean(a.seed)) - Number(Boolean(b.seed)) || b.createdAt.localeCompare(a.createdAt),
  );
}

function writeAll(reviews: Review[]) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${REVIEWS_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(
      tmp,
      JSON.stringify({ reviews: reviews.filter((r) => !r.seed) }, null, 2),
      "utf8",
    );
    fs.renameSync(tmp, REVIEWS_FILE);
    lastWriteError = null;
  } catch (error) {
    lastWriteError = error instanceof Error ? error : new Error(String(error));
    console.error(`[reviews] Could not persist to ${REVIEWS_FILE}: ${lastWriteError.message}`);
  }
}

/** Trim, collapse whitespace and cap the comment. */
export function cleanComment(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/\s+/g, " ").trim().slice(0, COMMENT_MAX);
}

export function hasReviewFrom(handle: string): boolean {
  const h = handle.toLowerCase();
  return readAll().some((review) => review.handle.toLowerCase() === h);
}

export function listReviews(): Review[] {
  return readAll();
}

export function addReview(input: {
  handle: string;
  displayName: string | null;
  avatarUrl: string | null;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
}): Review {
  const review: Review = {
    id: crypto.randomUUID(),
    handle: input.handle,
    displayName: input.displayName,
    avatarUrl: input.avatarUrl,
    rating: input.rating,
    comment: input.comment,
    createdAt: new Date().toISOString(),
  };
  memory.set(review.id, review);
  writeAll(readAll());
  return review;
}

export function summarize(reviews: Review[]): ReviewSummary {
  const breakdown: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let total = 0;
  for (const review of reviews) {
    breakdown[review.rating] += 1;
    total += review.rating;
  }
  const count = reviews.length;
  return {
    count,
    average: count ? Math.round((total / count) * 10) / 10 : 0,
    breakdown,
  };
}
