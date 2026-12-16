import { NextResponse } from "next/server";
import {
  activeSeason,
  calculateQuote,
  isRankKey,
  isSeasonKey,
  RANK_BY_KEY,
  type RankKey,
} from "@/lib/pricing";
import { createOrder, updateOrder } from "@/lib/orders";
import { PAYMENTS } from "@/lib/site";
import {
  baseUrl,
  createCheckoutSession,
  createQrPhIntent,
  isDemoMode,
} from "@/lib/paymongo";

/**
 * The hub's own GCash QR code. GCASHQRCODE-ONLY.png is the code cropped
 * away from the surrounding receipt card, with a proper quiet zone. It was
 * decoded with jsQR to confirm it still scans, and the merchant name and
 * number are shown as text beneath it in the UI.
 * Used whenever PayMongo is not configured, and as a fallback if a live
 * intent comes back without an image.
 */


export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  currentRank?: unknown;
  currentStars?: unknown;
  desiredRank?: unknown;
  targetStars?: unknown;
  heroSpam?: unknown;
  heroName?: unknown;
  season?: unknown;
  method?: unknown;
  identity?: unknown;
  tiktokUsername?: unknown;
  tiktokPhotoUrl?: unknown;
};

function cleanHandle(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim().replace(/^@/, "").slice(0, 40);
}

export async function POST(request: Request) {
  try {
    return await handleCheckout(request);
  } catch (error) {
    // Last line of defence: an unhandled exception here would return an empty
    // body, and the browser would only say "Unexpected end of JSON input".
    console.error("[checkout] unhandled error", error);
    return NextResponse.json(
      {
        error:
          "We couldn't start the payment just now. Please try again, or message @dakilangbangus on TikTok to pay directly.",
      },
      { status: 500 },
    );
  }
}

async function handleCheckout(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!isRankKey(body.currentRank) || !isRankKey(body.desiredRank)) {
    return NextResponse.json({ error: "Invalid rank selection." }, { status: 400 });
  }

  const method = body.method === "qrph" ? "qrph" : "gcash";

  // Same kill switch the UI reads, so a hidden button can never be hit by a
  // crafted request either.
  if (!PAYMENTS[method]) {
    return NextResponse.json(
      { error: `Sorry, ${method === "gcash" ? "GCash" : "QR Ph"} payments are paused. Please try the other option.` },
      { status: 503 },
    );
  }
  const identity = body.identity === "show" ? "show" : "hide";
  const heroName = typeof body.heroName === "string" ? body.heroName.trim() : "";

  if (body.heroSpam && !heroName) {
    return NextResponse.json(
      { error: "Please type the hero name for Hero Spam." },
      { status: 422 },
    );
  }

  if (identity === "show" && !cleanHandle(body.tiktokUsername)) {
    return NextResponse.json(
      { error: "Add your TikTok username to show your identity." },
      { status: 422 },
    );
  }

  // The season is decided server-side: a client cannot ask for Early Season
  // prices after the 20-day window has closed.
  const season = activeSeason();
  if (isSeasonKey(body.season) && body.season !== season) {
    return NextResponse.json(
      { error: `The ${body.season === "early" ? "Early" : "Regular"} Season is not open right now. Please refresh and try again.` },
      { status: 409 },
    );
  }

  const quote = calculateQuote({
    currentRank: body.currentRank as RankKey,
    currentStars: Number(body.currentStars ?? 0),
    desiredRank: body.desiredRank as RankKey,
    targetStars: Number(body.targetStars ?? 0),
    heroSpam: Boolean(body.heroSpam),
    heroName,
    season,
  });

  if (!quote.ok) {
    return NextResponse.json({ error: quote.error }, { status: 422 });
  }

  const order = createOrder({
    currentRank: quote.currentRank,
    currentStars: Number(body.currentStars ?? 0),
    desiredRank: quote.desiredRank,
    targetStars: Number(body.targetStars ?? 0),
    starsToGain: quote.starsToGain,
    heroSpam: Boolean(body.heroSpam && heroName),
    heroName,
    subtotal: quote.subtotal,
    heroSpamTotal: quote.heroSpam.total,
    total: quote.estimatedTotal,
    method,
    identity,
    tiktokUsername: identity === "show" ? cleanHandle(body.tiktokUsername) : undefined,
    tiktokPhotoUrl:
      identity === "show" && typeof body.tiktokPhotoUrl === "string"
        ? body.tiktokPhotoUrl.slice(0, 500)
        : undefined,
  });

  const description = `${quote.seasonName} · ${RANK_BY_KEY[quote.currentRank].name} ${body.currentStars}★ → ${RANK_BY_KEY[quote.desiredRank].name} ${body.targetStars}★ · ${order.reference}`;

  // ---- NO KEY: refuse instead of faking a payment ------------------------
  // The site never simulates a payment. If PayMongo is not configured, the
  // customer is told to pay manually rather than being shown a fake success.
  if (isDemoMode()) {
    console.error("[checkout] PAYMONGO_SECRET_KEY is not configured.");
    return NextResponse.json(
      {
        error:
          "Online payments are not switched on yet. Message @dakilangbangus on TikTok and we will take your payment directly.",
      },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }

if (!isDemoMode() && !/^(sk|rk)_(test|live)_/.test((process.env.PAYMONGO_SECRET_KEY ?? "").trim())) {
    console.error(
      "[checkout] PAYMONGO_SECRET_KEY is set but does not look like an sk_live_/sk_test_ key.",
    );
    return NextResponse.json(
      {
        error:
          "Online payments are temporarily unavailable. Message @dakilangbangus on TikTok and we'll take your payment manually.",
      },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }

  // ---- LIVE MODE ----------------------------------------------------------
  // GCash: hosted Checkout Session (redirect).
  // QR Ph:  a dynamic Payment Intent QR built for THIS order, so the amount
  //         encoded in the code equals order.total exactly — the client
  //         cannot pay a different amount, and the intent id lets the status
  //         poll confirm the payment without a webhook.
  try {
    if (method === "qrph") {
      const intent = await createQrPhIntent({
        amountCentavos: order.total,
        description,
        reference: order.reference,
        metadata: { reference: order.reference, service: "mlbb-pilot" },
      });

      if (!intent.qrImageUrl) {
        throw new Error("PayMongo did not return a QR image. Please try again.");
      }

      updateOrder(order.reference, { paymongoLinkId: intent.id });

      return NextResponse.json({
        mode: "live",
        reference: order.reference,
        method,
        total: order.total,
        qrImage: intent.qrImageUrl,
        qrAmount: order.total,
        qrExpiresInSeconds: 1800,
      });
    }

    const session = await createCheckoutSession({
      amountCentavos: order.total,
      description,
      reference: order.reference,
      method: "gcash",
      successUrl: `${baseUrl()}/checkout/${order.reference}?paid=1`,
      cancelUrl: `${baseUrl()}/?cancelled=${order.reference}#calculator`,
      metadata: { reference: order.reference, service: "mlbb-pilot" },
    });
    updateOrder(order.reference, { paymongoCheckoutId: session.id });
    return NextResponse.json({
      mode: "live",
      reference: order.reference,
      method,
      total: order.total,
      checkoutUrl: session.attributes.checkout_url,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not start the payment.";
    console.error("[checkout] PayMongo error", error);
    return NextResponse.json(
      {
        error:
          /not allowed|not activated|not configured|configuration/i.test(message)
            ? `${message} — message @dakilangbangus on TikTok and we'll take your payment manually.`
            : message,
      },
      { status: 502, headers: { "cache-control": "no-store" } },
    );
  }
}
