import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CheckCircle2, ReceiptText } from "lucide-react";
import { getOrderByReference } from "@/lib/orders";
import { RANK_BY_KEY, formatPeso, PRICE_TABLE } from "@/lib/pricing";
import { SITE } from "@/lib/site";
import OrderStatus from "@/components/OrderStatus";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const order = getOrderByReference(reference);

  // Deliberately NOT notFound(): a serverless filesystem can lose the order
  // between the checkout call and this page load. The customer already paid,
  // so give them a way to reach us instead of a dead 404.
  if (!order) return <MissingOrder reference={reference} />;

  return (
    <main className="relative z-[2] min-h-screen px-3 py-6 sm:px-5 sm:py-10">
      <div className="aurora-bg" aria-hidden="true" />

      <div className="relative mx-auto max-w-2xl">
        <Link
          href="/"
          className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-extrabold text-white/75 backdrop-blur transition hover:bg-white/10"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Dakilang Bangus
        </Link>

        <div className="card-xmas p-4 pt-7 sm:p-6 sm:pt-8">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/25 bg-gradient-to-br from-xmas-green/30 to-xmas-blue/25">
              <ReceiptText className="h-5 w-5 text-xmas-green-light" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/40">
                Order Confirmation
              </p>
              <h1 className="font-display text-xl font-extrabold leading-tight text-white sm:text-2xl">
                {SITE.fullName}
              </h1>
            </div>
          </div>

          <OrderStatus
            reference={order.reference}
            initialStatus={order.status}
            method={order.method}
            demo={!process.env.PAYMONGO_SECRET_KEY}
          />

          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <div className="glass px-3 py-2">
              <dt className="text-[10px] font-extrabold uppercase tracking-wider text-white/40">
                Current Rank
              </dt>
              <dd className="font-display font-extrabold text-xmas-red">
                {RANK_BY_KEY[order.currentRank].name} · {order.currentStars}★
              </dd>
            </div>
            <div className="glass px-3 py-2">
              <dt className="text-[10px] font-extrabold uppercase tracking-wider text-white/40">
                Desired Rank
              </dt>
              <dd className="font-display font-extrabold text-xmas-blue-light">
                {RANK_BY_KEY[order.desiredRank].name} · {order.targetStars}★
              </dd>
            </div>
            <div className="glass px-3 py-2">
              <dt className="text-[10px] font-extrabold uppercase tracking-wider text-white/40">
                Stars to Gain
              </dt>
              <dd className="font-display font-extrabold text-white">
                {order.starsToGain}
              </dd>
            </div>
            <div className="glass px-3 py-2">
              <dt className="text-[10px] font-extrabold uppercase tracking-wider text-white/40">
                Payment Method
              </dt>
              <dd className="font-display font-extrabold uppercase text-white">
                {order.method === "gcash" ? "GCash" : "QR Ph"}
              </dd>
            </div>
          </dl>

          <div className="glass mt-3 p-3">
            <p className="label-xmas">Price Breakdown</p>
            <ul className="mt-1.5 space-y-1 text-sm">
              <li className="flex justify-between gap-2">
                <span className="font-bold text-white/70">
                  {RANK_BY_KEY[order.currentRank].name} per star
                </span>
                <span className="font-extrabold text-white">
                  {formatPeso(PRICE_TABLE[order.currentRank])}
                </span>
              </li>
              <li className="flex justify-between gap-2">
                <span className="font-bold text-white/70">Subtotal</span>
                <span className="font-extrabold text-white">
                  {formatPeso(order.subtotal)}
                </span>
              </li>
              {order.heroSpam && (
                <li className="flex justify-between gap-2 text-xmas-blue-light">
                  <span className="font-bold">{order.heroName} Spam × ₱10.00</span>
                  <span className="font-extrabold">
                    {formatPeso(order.heroSpamTotal)}
                  </span>
                </li>
              )}
            </ul>
            <div className="mt-2 flex items-center justify-between rounded-xl border border-white/20 bg-gradient-to-r from-xmas-red/85 to-xmas-red-dark/85 px-3 py-2 text-white">
              <span className="font-display text-sm font-extrabold">Total</span>
              <span className="font-display text-xl font-extrabold">
                {formatPeso(order.total)}
              </span>
            </div>
          </div>

          <div className="mt-3 rounded-2xl border border-dashed border-xmas-blue/40 bg-xmas-blue/10 p-3">
            <p className="flex items-center gap-1.5 font-display text-sm font-extrabold text-xmas-blue-light">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Next step
            </p>
            <p className="mt-1 text-xs font-semibold leading-snug text-white/65">
              Send this Order ID or a screenshot of this page to{" "}
              <strong className="text-white">{SITE.tiktokHandle}</strong> on
              TikTok so we can confirm your payment and start the pilot.
            </p>
            <a
              href={SITE.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-2 text-sm"
            >
              Message {SITE.tiktokHandle}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] font-bold text-white/30">
          {SITE.registeredBusinessName} · DTI Registered · Payments by PayMongo
        </p>
      </div>
    </main>
  );
}

function MissingOrder({ reference }: { reference: string }) {
  return (
    <main className="relative z-[2] min-h-screen px-3 py-6 sm:px-5 sm:py-10">
      <div className="aurora-bg" aria-hidden="true" />

      <div className="relative mx-auto max-w-2xl">
        <Link
          href="/"
          className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-extrabold text-white/75 backdrop-blur transition hover:bg-white/10"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Dakilang Bangus
        </Link>

        <div className="card-xmas p-4 pt-7 sm:p-6 sm:pt-8">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-xmas-gold/40 bg-xmas-gold/15">
              <ReceiptText className="h-5 w-5 text-xmas-gold" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/40">
                Order lookup
              </p>
              <h1 className="font-display text-xl font-extrabold leading-tight text-white sm:text-2xl">
                We can&apos;t display this order right now
              </h1>
            </div>
          </div>

          <p className="mt-3 text-sm font-semibold leading-snug text-white/70">
            Your reference is
            <span className="mx-1 font-mono text-sm font-extrabold text-xmas-gold">
              {reference}
            </span>
            . If you already paid, nothing is lost — send that reference to us
            and we will confirm it manually.
          </p>

          <div className="mt-3 rounded-2xl border border-dashed border-xmas-blue/40 bg-xmas-blue/10 p-3">
            <p className="flex items-center gap-1.5 font-display text-sm font-extrabold text-xmas-blue-light">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Next step
            </p>
            <p className="mt-1 text-xs font-semibold leading-snug text-white/65">
              Send this reference or a screenshot of your payment to
              <strong className="text-white"> {SITE.tiktokHandle}</strong> on TikTok
              so we can confirm it and start the pilot.
            </p>
            <a
              href={SITE.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-2 text-sm"
            >
              Message {SITE.tiktokHandle}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] font-bold text-white/30">
          {SITE.registeredBusinessName} · DTI Registered · Payments by PayMongo
        </p>
      </div>
    </main>
  );
}
