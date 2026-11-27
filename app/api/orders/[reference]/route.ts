import { NextResponse } from "next/server";
import { getOrderByReference, publicOrder, updateOrder } from "@/lib/orders";
import { isDemoMode, retrieveCheckoutSession, retrievePaymentIntent } from "@/lib/paymongo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/orders/:reference — order status for the confirmation screen.
 * In demo mode ?demoPaid=1 marks the order paid so the whole flow can be
 * walked through without a PayMongo key. With a real key we also re-check
 * PayMongo in case the webhook is delayed.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ reference: string }> },
) {
  const { reference } = await context.params;
  const order = getOrderByReference(reference);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const url = new URL(request.url);

  if (isDemoMode() && url.searchParams.get("demoPaid") === "1" && order.status === "pending") {
    const paid = updateOrder(reference, {
      status: "paid",
      paidAt: new Date().toISOString(),
    });
    return NextResponse.json({ mode: "demo", order: publicOrder(paid ?? order) });
  }

  let current = order;

  if (!isDemoMode() && current.status === "pending") {
    try {
      if (current.paymongoCheckoutId) {
        const session = await retrieveCheckoutSession(current.paymongoCheckoutId);
        const attrs = session.attributes as {
          payments?: { attributes?: { status?: string } }[];
        };
        const paid = attrs.payments?.some((p) => p.attributes?.status === "paid");
        if (paid) {
          current =
            updateOrder(reference, {
              status: "paid",
              paidAt: new Date().toISOString(),
            }) ?? current;
        }
      } else if (current.paymongoLinkId) {
        const intent = await retrievePaymentIntent(current.paymongoLinkId);
        if (intent.attributes.status === "succeeded") {
          current =
            updateOrder(reference, {
              status: "paid",
              paidAt: new Date().toISOString(),
            }) ?? current;
        }
      }
    } catch {
      // Ignore network hiccups — the webhook is the source of truth.
    }
  }

  return NextResponse.json(
    { mode: isDemoMode() ? "demo" : "live", order: publicOrder(current) },
    { headers: { "cache-control": "no-store" } },
  );
}
