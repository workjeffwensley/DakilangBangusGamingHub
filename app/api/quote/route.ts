import { NextResponse } from "next/server";
import {
  calculateQuote,
  isRankKey,
  type RankKey,
} from "@/lib/pricing";

export const runtime = "nodejs";

type Body = {
  currentRank?: unknown;
  currentStars?: unknown;
  desiredRank?: unknown;
  targetStars?: unknown;
  heroSpam?: unknown;
  heroName?: unknown;
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!isRankKey(body.currentRank) || !isRankKey(body.desiredRank)) {
    return NextResponse.json({ error: "Invalid rank selection." }, { status: 400 });
  }

  const quote = calculateQuote({
    currentRank: body.currentRank as RankKey,
    currentStars: Number(body.currentStars ?? 0),
    desiredRank: body.desiredRank as RankKey,
    targetStars: Number(body.targetStars ?? 0),
    heroSpam: Boolean(body.heroSpam),
    heroName: typeof body.heroName === "string" ? body.heroName : "",
  });

  return NextResponse.json(quote, {
    status: quote.ok ? 200 : 422,
    headers: { "cache-control": "no-store" },
  });
}
