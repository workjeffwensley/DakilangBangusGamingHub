/**
 * PayMongo integration — GCash (hosted Checkout) and QR Ph (Payment Intent +
 * QR image).
 *
 * Docs:
 *  - Checkout Sessions: POST https://api.paymongo.com/v1/checkout_sessions
 *    payment_method_types accepts "gcash" and "qrph".
 *  - Payment Intents:   POST https://api.paymongo.com/v1/payment_intents
 *    payment_method_allowed: ["qrph"], then attach a qrph payment method (the
 *    billing email is REQUIRED) and the returned next_action.code.image_url is
 *    the QR to show the customer.
 *
 * Set PAYMONGO_SECRET_KEY (sk_test_… / sk_live_…) and NEXT_PUBLIC_BASE_URL.
 * Without a key the routes run in DEMO mode so the site is fully clickable.
 */

import { createHmac, timingSafeEqual } from "node:crypto";
import { PAYMENTS } from "./site";

const API = "https://api.paymongo.com/v1";

/**
 * `.env` files are pasted into by hand, often with a stray leading space
 * (`PAYMONGO_SECRET_KEY= sk_test_…`). An untrimmed key becomes a malformed
 * Basic auth header and PayMongo answers 401 on every request.
 */
function secretKey(): string {
  return (process.env.PAYMONGO_SECRET_KEY ?? "").trim();
}

export const isDemoMode = () => !secretKey();

function authHeader() {
  const secret = secretKey();
  if (!secret) throw new Error("PAYMONGO_SECRET_KEY is not configured");
  return `Basic ${Buffer.from(`${secret}:`).toString("base64")}`;
}

export function baseUrl(): string {
  const configured = (process.env.NEXT_PUBLIC_BASE_URL ?? "").trim().replace(/\/+$/, "");

  // A production deploy that inherited `http://localhost:3000` from the local
  // .env sends the customer back to their own machine after paying — the
  // browser shows a connection error / 404 and the order looks lost. Never
  // let a localhost base URL out of a deployed environment.
  const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(configured);
  const deployed = Boolean(process.env.VERCEL_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL);

  if (configured && !(isLocal && deployed)) return configured;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return configured || "http://localhost:3000";
}

type PayMongoResponse<T> = { data: T };

async function paymongo<T>(
  path: string,
  init: { method: "GET" | "POST"; body?: unknown },
): Promise<PayMongoResponse<T>> {
  const res = await fetch(`${API}${path}`, {
    method: init.method,
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      authorization: authHeader(),
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });

  const text = await res.text();
  let json: {
    errors?: { detail?: string; code?: string }[];
    data?: unknown;
  } = {};
  try {
    // PayMongo's edge can answer with an HTML error page during outages.
    json = text ? JSON.parse(text) : {};
  } catch {
    json = {};
  }
  if (!res.ok) {
    const detail =
      json?.errors?.map((e) => e.detail).filter(Boolean).join("; ") ||
      (res.status >= 500
        ? `PayMongo is unavailable right now (HTTP ${res.status}). Please try again in a moment.`
        : `PayMongo rejected the request (HTTP ${res.status}).`);
    throw new Error(detail);
  }
  if (!json || typeof json !== "object" || json.data === undefined) {
    throw new Error(
      "PayMongo returned an unexpected response. Please try again in a moment.",
    );
  }
  return json as PayMongoResponse<T>;
}

export type CheckoutSession = {
  id: string;
  attributes: { checkout_url: string; status: string };
};

export async function createCheckoutSession(params: {
  amountCentavos: number;
  description: string;
  reference: string;
  method: "gcash" | "qrph";
  successUrl: string;
  cancelUrl: string;
  metadata: Record<string, string>;
}) {
  const result = await paymongo<CheckoutSession>("/checkout_sessions", {
    method: "POST",
    body: {
      data: {
        attributes: {
          billing_information_fields_editable: "disabled",
          description: params.description,
          line_items: [
            {
              currency: "PHP",
              amount: params.amountCentavos,
              name: "MLBB Pilot Service",
              quantity: 1,
            },
          ],
          payment_method_types: [params.method],
          reference_number: params.reference,
          send_email_receipt: false,
          show_description: true,
          show_line_items: true,
          success_url: params.successUrl,
          cancel_url: params.cancelUrl,
          metadata: params.metadata,
        },
      },
    },
  });
  return result.data;
}

export async function retrieveCheckoutSession(id: string) {
  return (
    await paymongo<CheckoutSession & { attributes: Record<string, unknown> }>(
      `/checkout_sessions/${id}`,
      { method: "GET" },
    )
  ).data;
}

export type QrPaymentIntent = {
  id: string;
  attributes: {
    status: string;
    amount: number;
    next_action?: {
      type?: string;
      code?: { image_url?: string; test_url?: string; id?: string };
    } | null;
  };
};

/**
 * QR Ph via Payment Intent: create intent → create qrph payment method →
 * attach → the returned QR image is what the customer scans.
 */
export async function createQrPhIntent(params: {
  amountCentavos: number;
  description: string;
  reference: string;
  metadata: Record<string, string>;
}) {
  const intent = await paymongo<QrPaymentIntent>("/payment_intents", {
    method: "POST",
    body: {
      data: {
        attributes: {
          amount: params.amountCentavos,
          currency: "PHP",
          description: params.description,
          payment_method_allowed: ["qrph"],
          metadata: { ...params.metadata, reference: params.reference },
        },
      },
    },
  });

  // PayMongo rejects a qrph payment method without billing.email, so every
  // request carries a per-order placeholder. TODO: swap for the customer's real
  // email once the checkout form collects one.
  const method = await paymongo<{ id: string }>("/payment_methods", {
    method: "POST",
    body: {
      data: {
        attributes: {
          type: "qrph",
          billing: {
            name: "Dakilang Bangus Client",
            email: `client+${params.reference.toLowerCase()}@dakilangbangus.com`,
          },
        },
      },
    },
  });

  const attached = await paymongo<QrPaymentIntent>(
    `/payment_intents/${intent.data.id}/attach`,
    {
      method: "POST",
      body: {
        data: {
          attributes: {
            payment_method: method.data.id,
          },
        },
      },
    },
  );

  return {
    id: attached.data.id,
    status: attached.data.attributes.status,
    qrImageUrl:
      attached.data.attributes.next_action?.code?.image_url ||
      attached.data.attributes.next_action?.code?.test_url ||
      null,
  };
}

export async function retrievePaymentIntent(id: string) {
  return (await paymongo<QrPaymentIntent>(`/payment_intents/${id}`, { method: "GET" }))
    .data;
}

/**
 * A Checkout Session is "paid" when its status says so or when any of its
 * payments has been paid. Checking both keeps a delayed status field from
 * leaving a paying client stuck on "Waiting for payment".
 */
export function sessionIsPaid(session: {
  attributes: Record<string, unknown>;
}): boolean {
  const attrs = session.attributes as {
    status?: string;
    payments?: { attributes?: { status?: string } }[];
  };
  if (attrs.status === "paid") return true;
  return Boolean(attrs.payments?.some((p) => p.attributes?.status === "paid"));
}

/** Constant-time-ish comparison for the PayMongo signature verification. */
export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
): "valid" | "invalid" | "skipped" {
  const secret = (process.env.PAYMONGO_WEBHOOK_SECRET ?? "").trim();
  if (!secret) return "skipped";
  if (!signatureHeader) return "invalid";

  const parts = Object.fromEntries(
    signatureHeader.split(",").map((part) => {
      const [key, value] = part.split("=");
      return [key?.trim(), value?.trim()];
    }),
  );

  const timestamp = parts.t;
  const signature = parts.te || parts.li;
  if (!timestamp || !signature) return "invalid";

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  if (a.length !== b.length) return "invalid";
  return timingSafeEqual(a, b) ? "valid" : "invalid";
}
