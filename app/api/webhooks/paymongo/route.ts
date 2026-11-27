import { NextResponse } from "next/server";
import { updateOrder } from "@/lib/orders";
import { verifyWebhookSignature } from "@/lib/paymongo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PayMongoEvent = {
  data?: {
    attributes?: {
      type?: string;
      data?: {
        id?: string;
        attributes?: {
          reference_number?: string | null;
          metadata?: Record<string, string> | null;
          status?: string;
          payments?: { id?: string; attributes?: { status?: string } }[];
        };
      };
    };
  };
};

function referenceFrom(event: PayMongoEvent): string | undefined {
  const attrs = event.data?.attributes?.data?.attributes;
  return (
    attrs?.metadata?.reference ||
    attrs?.reference_number ||
    undefined
  );
}

export async function POST(request: Request) {
  const raw = await request.text();
  const verdict = verifyWebhookSignature(
    raw,
    request.headers.get("paymongo-signature"),
  );

  if (verdict === "invalid") {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  let event: PayMongoEvent;
  try {
    event = JSON.parse(raw) as PayMongoEvent;
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const type = event.data?.attributes?.type ?? "";
  const reference = referenceFrom(event);

  if (reference && type.endsWith("payment.paid")) {
    const paymentId = event.data?.attributes?.data?.attributes?.payments?.[0]?.id;
    updateOrder(reference, {
      status: "paid",
      paidAt: new Date().toISOString(),
      paymongoPaymentId: paymentId,
    });
  }

  return NextResponse.json({ received: true, type });
}
