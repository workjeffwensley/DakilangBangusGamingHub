import { NextResponse } from "next/server";
import {
  addReview,
  COMMENT_MAX,
  COMMENT_MIN,
  hasReviewFrom,
  listReviews,
  summarize,
  type Review,
} from "@/lib/feedback";
import { isValidHandle, normalizeHandle, resolveProfile } from "@/lib/tiktok";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/reviews → every review + the star summary (newest first). */
export async function GET() {
  const reviews = listReviews();
  return NextResponse.json(
    { reviews, summary: summarize(reviews) },
    { headers: { "cache-control": "no-store" } },
  );
}

type Body = {
  handle?: unknown;
  rating?: unknown;
  comment?: unknown;
};

/**
 * POST /api/reviews
 *
 * Flow enforced here, not just in the UI:
 *   1. the TikTok handle must resolve on TikTok (verified profile),
 *   2. the star rating must be 1–5,
 *   3. the comment is required (10–400 characters),
 *   4. one review per TikTok account.
 */
export async function POST(request: Request) {
  try {
    return await handlePost(request);
  } catch (error) {
    console.error("[reviews] unhandled error", error);
    return NextResponse.json(
      {
        error:
          "We couldn't save your feedback just now. Please try again in a moment.",
      },
      { status: 500 },
    );
  }
}

async function handlePost(request: Request): Promise<NextResponse> {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  // ---- 1. TikTok username -------------------------------------------------
  const handle = normalizeHandle(typeof body.handle === "string" ? body.handle : "");
  if (!isValidHandle(handle)) {
    return NextResponse.json(
      { error: "Enter a valid TikTok username (letters, numbers, _ and . only).", field: "handle" },
      { status: 400 },
    );
  }

  const profile = await resolveProfile(handle);
  if (profile.source === "unverified") {
    return NextResponse.json(
      {
        error: `We couldn't find @${handle} on TikTok. Double-check your username and try again.`,
        field: "handle",
        avatarUrl: null,
        checkedHandle: handle,
      },
      { status: 422, headers: { "cache-control": "no-store" } },
    );
  }

  // ---- 2. Star rating -----------------------------------------------------
  const ratingNumber = Number(body.rating);
  if (!Number.isInteger(ratingNumber) || ratingNumber < 1 || ratingNumber > 5) {
    return NextResponse.json(
      { error: "Choose a star rating from 1 to 5.", field: "rating" },
      { status: 400 },
    );
  }

  // ---- 3. Comment is required --------------------------------------------
  const comment = typeof body.comment === "string" ? body.comment.replace(/\s+/g, " ").trim() : "";
  if (!comment) {
    return NextResponse.json(
      { error: "Please write a short comment before submitting.", field: "comment" },
      { status: 400 },
    );
  }
  if (comment.length < COMMENT_MIN) {
    return NextResponse.json(
      {
        error: `Your comment is too short — write at least ${COMMENT_MIN} characters.`,
        field: "comment",
      },
      { status: 422 },
    );
  }
  if (comment.length > COMMENT_MAX) {
    return NextResponse.json(
      { error: `Please keep your comment under ${COMMENT_MAX} characters.`, field: "comment" },
      { status: 422 },
    );
  }

  // ---- 4. One review per account -----------------------------------------
  const canonical = profile.handle || handle;
  if (hasReviewFrom(canonical)) {
    return NextResponse.json(
      { error: `@${canonical} has already left feedback. Thank you!`, field: "handle" },
      { status: 409 },
    );
  }

  const review = addReview({
    handle: canonical,
    displayName: profile.displayName,
    avatarUrl: profile.avatarUrl,
    rating: ratingNumber as 1 | 2 | 3 | 4 | 5,
    comment,
  });

  const reviews: Review[] = listReviews();
  return NextResponse.json(
    { review, reviews, summary: summarize(reviews) },
    { status: 201, headers: { "cache-control": "no-store" } },
  );
}
