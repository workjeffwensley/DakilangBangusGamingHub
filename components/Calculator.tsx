"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  BadgeCheck,
  BadgePercent,
  ChevronDown,
  Check,
  CircleAlert,
  Eye,
  EyeOff,
  Flag,
  Info,
  QrCode,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Star,
  Gamepad2,
  Target,
  TriangleAlert,
  X,
} from "lucide-react";
import {
  calculateQuote,
  formatPeso,
  HERO_SPAM_PER_STAR,
  isMythicFamily,
  PRICE_TABLE,
  RANKS,
  RANK_BY_KEY,
  resolveRank,
  type RankInfo,
  type RankKey,
} from "@/lib/pricing";
import { GCASH, PAYMENTS, SITE } from "@/lib/site";
import { readJson } from "@/lib/http";
import TikTokAvatar from "./TikTokAvatar";
import Reveal from "./Reveal";

type Identity = "hide" | "show";
type Step = "result" | "qr" | "receipt";

type PaymentResponse = {
  mode: "demo" | "live";
  reference: string;
  method: "gcash" | "qrph";
  total: number;
  checkoutUrl?: string;
  qrImage?: string | null;
  qrAmount?: number;
  error?: string;
};

const DEFAULT_CURRENT: RankKey = "epic";
const DEFAULT_DESIRED: RankKey = "legend";

export default function Calculator() {
  const [currentRank, setCurrentRank] = useState<RankKey>(DEFAULT_CURRENT);
  const [currentStars, setCurrentStars] = useState("0");
  const [desiredRank, setDesiredRank] = useState<RankKey>(DEFAULT_DESIRED);
  const [targetStars, setTargetStars] = useState("25");

  const [fieldsTab, setFieldsTab] = useState<"current" | "desired">("current");
  // `heroSpam` = the customer wants it. `heroOpen` = the panel is expanded.
  // They must be independent, otherwise unticking the box closes the panel.
  const [heroSpam, setHeroSpam] = useState(false);
  const [heroOpen, setHeroOpen] = useState(false);
  const [heroName, setHeroName] = useState("");

  const [identity, setIdentity] = useState<Identity>("hide");
  const [tiktokUsername, setTiktokUsername] = useState("");
  const [tiktokPhotoUrl, setTiktokPhotoUrl] = useState("");

  const [step, setStep] = useState<Step>("result");
  const [busy, setBusy] = useState<"" | "gcash" | "qrph">("");
  const [payment, setPayment] = useState<PaymentResponse | null>(null);
  const [error, setError] = useState("");

  const quote = useMemo(
    () =>
      calculateQuote({
        currentRank,
        currentStars: Number(currentStars || 0),
        desiredRank,
        targetStars: Number(targetStars || 0),
        heroSpam,
        heroName,
      }),
    [currentRank, currentStars, desiredRank, targetStars, heroSpam, heroName],
  );

  const heroRequired = heroSpam && !heroName.trim();
  const identityMissing = identity === "show" && !tiktokUsername.trim().replace(/^@/, "");
  const canPay = quote.ok && !heroRequired && !identityMissing && !busy;

  const currentLabel = RANK_BY_KEY[resolveRank(currentRank, Number(currentStars || 0))];
  const desiredLabel = RANK_BY_KEY[resolveRank(desiredRank, Number(targetStars || 0))];

  async function pay(method: "gcash" | "qrph") {
    if (!canPay) return;
    setBusy(method);
    setError("");
    setPayment(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentRank,
          currentStars: Number(currentStars || 0),
          desiredRank,
          targetStars: Number(targetStars || 0),
          heroSpam: heroSpam && Boolean(heroName.trim()),
          heroName: heroName.trim(),
          method,
          identity,
          tiktokUsername: tiktokUsername.trim(),
          tiktokPhotoUrl: tiktokPhotoUrl.trim(),
        }),
      });
      // Never call res.json() blindly: an empty body (the route crashed) or an
      // HTML error page throws "Unexpected end of JSON input" and hides the real
      // reason from both the customer and support.
      const result = await readJson<PaymentResponse>(res);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const data = result.data;
      setPayment(data);

      // GCash hands off to the PayMongo hosted checkout. QR Ph stays in the
      // modal: the code is generated for this order and already carries its
      // exact total, so the client cannot pay a different amount.
      if (data.mode === "live" && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      if (method === "gcash") {
        // No order lookup: show the receipt from the data we just received.
        setStep("receipt");
        return;
      }

      setStep("qr");
    } catch (err) {
      // Never hide the real reason — it makes support impossible.
      const detail = err instanceof Error ? err.message : String(err);
      setError(
        /fetch|network|load failed/i.test(detail)
          ? "Couldn't reach the payment server. If you're on `npm run dev`, wait for it to finish compiling, then try again."
          : `Payment failed: ${detail}`
      );
    } finally {
      setBusy("");
    }
  }

  return (
    <section id="calculator" className="relative px-3 py-8 sm:px-5">
      <div className="mx-auto max-w-4xl">
        <div className="mb-4 text-center">
          <span className="pill bg-xmas-green">🧮 Order Calculator</span>
          <h2 className="heading-claus mt-2 text-2xl sm:text-4xl">
            Build Your Pilot Order
          </h2>
          <p className="mx-auto mt-1 max-w-xl text-sm font-bold text-xmas-cream/80">
            Set your current rank, pick where you want to reach, and the total
            updates live.
          </p>
        </div>

        <div className="card-xmas p-4 pt-7 sm:p-6 sm:pt-8">
          {/* ---- Current (left) and Desired (right) side by side ---- */}
          <Reveal className="grid gap-3 md:grid-cols-2" delay={1}>
            <RankCard
              tab="current"
              active={fieldsTab === "current"}
              onSelect={() => setFieldsTab("current")}
              label="Current Rank"
              callout="I AM CURRENTLY"
              rank={currentRank}
              onRank={setCurrentRank}
              stars={currentStars}
              onStars={setCurrentStars}
              starsLabel="Current Stars"
              resolved={currentLabel}
              accent="red"
            />
            <RankCard
              tab="desired"
              active={fieldsTab === "desired"}
              onSelect={() => setFieldsTab("desired")}
              label="Desired Rank"
              callout="I WANT TO REACH"
              rank={desiredRank}
              onRank={setDesiredRank}
              stars={targetStars}
              onStars={setTargetStars}
              starsLabel="Target Stars"
              resolved={desiredLabel}
              accent="green"
            />
          </Reveal>

          {/* TOTAL PRICE */}
  <Reveal className="glass-strong mt-4 p-3 sm:p-4" delay={2}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="flex items-center gap-2 font-display text-lg font-extrabold text-white">
        <ReceiptText className="h-5 w-5 text-xmas-green" aria-hidden="true" />
        Total Price
      </h3>
      <span className="flex items-center gap-1.5 rounded-full border border-white/15 bg-xmas-green/15 px-3 py-1 text-xs font-extrabold text-xmas-green-light">
        <Star className="h-3.5 w-3.5" aria-hidden="true" />
        {quote.ok ? `${quote.starsToGain} stars to gain` : "Set your ranks"}
      </span>
    </div>

    {/* Hero spam accordion */}
    <div className="mt-3 overflow-hidden rounded-xl border border-white/15 bg-white/5">
      <button
        type="button"
        onClick={() => setHeroOpen((v) => !v)}
        aria-expanded={heroOpen}
        className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition ${
          heroOpen ? "bg-xmas-blue/20" : "hover:bg-white/5"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2.5 font-display text-sm font-extrabold text-white">
          <span
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border ${
              heroSpam
                ? "border-xmas-blue/50 bg-xmas-blue/25 text-xmas-blue-light"
                : "border-white/15 bg-white/5 text-white/60"
            }`}
          >
            <Gamepad2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-1.5">
              <span className="truncate">WITH HERO SPAM</span>
              {heroSpam && !heroOpen && (
                <span className="rounded-full border border-xmas-green/40 bg-xmas-green/20 px-1.5 py-px text-[9px] font-extrabold uppercase tracking-wider text-xmas-green-light">
                  on
                </span>
              )}
            </span>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-xmas-blue-light/80">
              +{formatPeso(HERO_SPAM_PER_STAR)} per star
            </span>
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-white/50 transition-transform ${
            heroOpen ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {heroOpen && (
        <div className="space-y-2.5 border-t border-white/10 p-3">
          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={heroSpam}
              onChange={(e) => setHeroSpam(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-xmas-green"
            />
            <span className="text-sm font-bold text-white/85">
              ADD HERO SPAM
              <span className="ml-1 block text-[11px] font-semibold text-white/45">
                Check to add
              </span>
            </span>
          </label>
          <div>
            <label htmlFor="heroName" className="label-xmas">
              What Hero? <span className="text-xmas-red">(Required)</span>
            </label>
            <input
              id="heroName"
              type="text"
              value={heroName}
              onChange={(e) => setHeroName(e.target.value)}
              maxLength={30}
              placeholder="e.g. Gusion"
              className="field mt-1"
            />
            {heroRequired && (
              <p className="mt-1 flex items-center gap-1 text-[11px] font-bold text-xmas-red">
                <TriangleAlert className="h-3 w-3" aria-hidden="true" />
                Type the hero name to include Hero Spam in the total.
              </p>
            )}
          </div>
        </div>
      )}
    </div>

    {/* Price breakdown */}
    <div className="glass mt-3 p-3">
      <p className="label-xmas">Price Breakdown</p>

      {!quote.ok ? (
        <p className="mt-1.5 flex items-start gap-1.5 text-sm font-bold text-xmas-red">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {quote.error}
        </p>
      ) : (
        <ul className="mt-2 space-y-1.5">
          {quote.lines.map((line) => (
            <li
              key={line.rank}
              className="flex items-start justify-between gap-2 text-sm"
            >
              <span className="min-w-0 font-bold text-white/85">
                <span className="inline-flex flex-wrap items-center gap-1">
                  <span className="font-extrabold">{line.name}</span>
                  <span className="text-xs font-semibold text-white/45">
                    {line.stars} × {formatPeso(line.pricePerStar)}
                  </span>
                </span>
              </span>
              <span className="shrink-0 font-extrabold text-white">
                {formatPeso(line.total)}
              </span>
            </li>
          ))}

          {quote.heroSpam.applied && (
            <li className="flex items-start justify-between gap-2 rounded-lg border border-xmas-blue/25 bg-xmas-blue/10 px-2 py-1.5 text-sm">
              <span className="inline-flex min-w-0 items-center gap-1.5 font-bold text-xmas-blue-light">
                <Gamepad2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate font-extrabold">
                  {quote.heroSpam.heroName} Spam
                </span>
                <span className="text-xs font-semibold text-xmas-blue-light/60">
                  {quote.starsToGain} × {formatPeso(HERO_SPAM_PER_STAR)}
                </span>
              </span>
              <span className="shrink-0 font-extrabold text-xmas-blue-light">
                {formatPeso(quote.heroSpam.total)}
              </span>
            </li>
          )}
        </ul>
      )}

      <dl className="mt-3 space-y-1.5 border-t border-white/10 pt-2.5 text-sm">
        <div className="flex items-center justify-between">
          <dt className="font-bold text-white/55">Stars to gain</dt>
          <dd className="font-extrabold text-white">
            {quote.ok ? quote.starsToGain : "—"}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="font-bold text-white/55">Subtotal</dt>
          <dd className="font-extrabold text-white">
            {quote.ok ? formatPeso(quote.subtotal) : "—"}
          </dd>
        </div>
        <div className="flex items-center justify-between opacity-55">
          <dt className="flex items-center gap-1.5 font-bold text-white/55">
            <BadgePercent className="h-3.5 w-3.5" aria-hidden="true" />
            Discount <span className="text-[10px]">(soon)</span>
          </dt>
          <dd className="font-extrabold text-white">?</dd>
        </div>
        <div className="mt-1 flex items-center justify-between rounded-xl border border-white/20 bg-gradient-to-r from-xmas-red/85 to-xmas-red-dark/85 px-3 py-2 text-white shadow-[0_14px_34px_-18px_rgba(255,77,109,0.9)]">
          <dt className="flex items-center gap-1.5 font-display text-sm font-extrabold">
            <ReceiptText className="h-4 w-4" aria-hidden="true" />
            Estimated Total
          </dt>
          <dd className="font-display text-lg font-extrabold sm:text-xl">
            {quote.ok ? formatPeso(quote.estimatedTotal) : "—"}
          </dd>
        </div>
      </dl>

      <p className="mt-2 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-white/35">
        <Info className="h-3 w-3" aria-hidden="true" />
        Rate: {RANK_BY_KEY[quote.currentRank].name}{" "}
        {formatPeso(PRICE_TABLE[quote.currentRank])} →{" "}
        {RANK_BY_KEY[quote.desiredRank].name}{" "}
        {formatPeso(PRICE_TABLE[quote.desiredRank])} per star
      </p>
    </div>

    {/* Legit-client identity */}
    <div className="glass mt-3 p-3">
      <p className="flex items-center gap-1.5 font-display text-sm font-extrabold text-white">
        <BadgeCheck className="h-4 w-4 text-xmas-green" aria-hidden="true" />
        How do we know you&apos;re a legit client?
      </p>
      <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-white/5 p-1">
        <button
          type="button"
          onClick={() => setIdentity("hide")}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-extrabold transition sm:text-sm ${
            identity === "hide"
              ? "border border-xmas-green/50 bg-xmas-green/20 text-xmas-green-light"
              : "border border-transparent text-white/50 hover:bg-white/5"
          }`}
        >
          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          Hide Identity
        </button>
        <button
          type="button"
          onClick={() => setIdentity("show")}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-extrabold transition sm:text-sm ${
            identity === "show"
              ? "border border-xmas-blue/50 bg-xmas-blue/20 text-xmas-blue-light"
              : "border border-transparent text-white/50 hover:bg-white/5"
          }`}
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          Show Identity
        </button>
      </div>
      <p className="mt-2 text-[11px] font-semibold leading-snug text-white/50 sm:text-xs">
        {identity === "hide"
          ? "Your identity will not be shown publicly."
          : "Your username and TikTok profile photo can be displayed in Recent Clients — only after your payment is confirmed."}
      </p>

      {identity === "show" && (
        <div className="mt-2 space-y-2">
          <div>
            <label htmlFor="ttUser" className="label-xmas">
              TikTok Username{" "}
              <span className="text-xmas-red">(Required)</span>
            </label>
            <input
              id="ttUser"
              type="text"
              value={tiktokUsername}
              onChange={(e) => setTiktokUsername(e.target.value)}
              placeholder="@your_tiktok_username"
              className="field mt-1"
            />
          </div>

          {/* Live TikTok preview — the photo is loaded from TikTok itself */}
          <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.06] p-2.5">
            <TikTokAvatar username={tiktokUsername} size={52} />
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/40">
                TikTok Profile Preview
              </p>
              <p className="truncate font-display text-sm font-extrabold text-white">
                {tiktokUsername.trim()
                  ? "@" + tiktokUsername.trim().replace(/^@+/, "")
                  : "Type your username"}
              </p>
              <p className="text-[10px] font-semibold text-xmas-green-light/80">
                Shown in Recent Clients only after payment is confirmed
              </p>
            </div>
          </div>
          <div>
            <label htmlFor="ttPhoto" className="label-xmas">
              TikTok Profile Photo Link (optional)
            </label>
            <input
              id="ttPhoto"
              type="url"
              value={tiktokPhotoUrl}
              onChange={(e) => setTiktokPhotoUrl(e.target.value)}
              placeholder="https://…"
              className="field mt-1"
            />
          </div>
        </div>
      )}

      {/* Data privacy — shown for both Hide and Show identity */}
      <p className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2 text-[10px] font-semibold leading-snug text-white/45">
        <ShieldCheck className="mt-px h-3 w-3 shrink-0 text-xmas-green/80" aria-hidden="true" />
        <span>
          <strong className="text-white/65">Data Privacy.</strong> Your TikTok
          username and photo are used only to verify your order and, if you
          chose Show Identity, to display it in Recent Clients after payment.
          We never sell or share your data, and you may ask us to remove your
          identity at any time by messaging @dakilangbangus on TikTok.

          {/* Legal basis, cited beneath the plain-language notice */}
          <span className="mt-1.5 block border-t border-white/10 pt-1.5 text-[9px] font-medium leading-snug text-white/30">
            This notice is issued under Republic Act No. 10173, the
            <em className="not-italic text-white/40">Data Privacy Act of 2012</em>.
            We process your personal information on the basis of your consent
            (Sec. 12[a]) and only for the purpose stated above, in line with your
            rights as a data subject under Sec. 16. Concerns may be raised with
            the National Privacy Commission (privacy.gov.ph).
          </span>
        </span>
      </p>
    </div>

    {/* Pay buttons */}
    <div className="mt-3 space-y-2">
      <button
        type="button"
        onClick={() => PAYMENTS.gcash && pay("gcash")}
        disabled={!PAYMENTS.gcash || !canPay}
        aria-disabled={!PAYMENTS.gcash || !canPay}
        title={
          PAYMENTS.gcash
            ? undefined
            : "GCash checkout is coming soon - please pay with QR Code for now."
        }
        className={
          PAYMENTS.gcash
            ? "btn-primary text-base sm:text-lg"
            : "flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/[0.04] px-5 py-3 font-display text-base font-extrabold text-white/40 sm:text-lg"
        }
      >
        <span
          className={
            PAYMENTS.gcash
              ? "grid h-6 w-6 place-items-center rounded-full bg-white text-xs font-extrabold text-xmas-blue"
              : "grid h-6 w-6 place-items-center rounded-full bg-white/10 text-xs font-extrabold text-white/40"
          }
        >
          G
        </span>
        {PAYMENTS.gcash
          ? busy === "gcash"
            ? "Opening GCash..."
            : "Pay with GCash"
          : "Pay with GCash (soon)"}
        {PAYMENTS.gcash && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        {!PAYMENTS.gcash && (
          <span className="rounded-full border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-white/45">
            soon
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() => pay("qrph")}
        disabled={!canPay}
        className="btn-secondary text-sm sm:text-base"
      >
        <QrCode className="h-4 w-4" aria-hidden="true" />
        {busy === "qrph" ? "Preparing QR…" : "Pay with QR Code (QR Ph)"}
      </button>

      {!PAYMENTS.gcash && (
        <p className="flex items-start gap-1.5 rounded-lg border border-xmas-blue/25 bg-xmas-blue/10 px-3 py-2 text-[11px] font-semibold leading-snug text-xmas-blue-light">
          <Info className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>GCash checkout is coming soon. For now, pay with <strong className="text-white">QR Code (QR Ph)</strong> — it works with GCash too.</span>
        </p>
      )}

      {(error || heroRequired || identityMissing) && (
        <p className="flex items-center gap-1.5 rounded-lg border border-xmas-red/30 bg-xmas-red/10 px-3 py-2 text-xs font-bold text-xmas-red">
          <CircleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error ||
            (heroRequired
              ? "Add the hero name for Hero Spam."
              : "Add your TikTok username to show your identity.")}
        </p>
      )}
    </div>
  </Reveal>

          {/* Receipt — portalled, and rendered from the checkout response so
              there is no order lookup that can leave the customer stuck. */}
          {step === "receipt" && payment && typeof document !== "undefined" &&
            createPortal(
              (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Order receipt"
              className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-3 backdrop-blur-md"
              onClick={() => setStep("result")}
            >
              <div
                className="card-xmas mx-auto w-full max-w-[340px] rounded-3xl p-4 text-center"
                onClick={(e) => e.stopPropagation()}
              >
                <p className="flex items-center justify-center gap-1.5 font-display text-lg font-extrabold text-white">
                  <Check className="h-5 w-5 text-xmas-green-light" aria-hidden="true" />
                  Order created
                </p>
                <p className="mt-1 text-xs font-semibold text-white/60">
                  Keep this Order ID — send it to us on TikTok and we will start
                  the pilot.
                </p>

                <div className="mt-3 rounded-2xl border border-white/15 bg-white/[0.07] px-3 py-2.5 text-left">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/40">
                    Order ID
                  </p>
                  <p className="truncate font-mono text-xl font-extrabold tracking-wider text-xmas-gold">
                    {payment.reference}
                  </p>
                </div>

                <div className="mt-2 rounded-xl bg-xmas-red px-3 py-2 text-white">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-white/80">
                    Total
                  </p>
                  <p className="font-display text-2xl font-extrabold">
                    {formatPeso(payment.total)}
                  </p>
                </div>

                <a
                  href={SITE.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary mt-3 w-full py-2 text-sm"
                >
                  Message {SITE.tiktokHandle}
                </a>
                <button
                  type="button"
                  onClick={() => setStep("result")}
                  className="mt-2 text-xs font-bold text-white/50 underline"
                >
                  Close
                </button>
              </div>
            </div>
              ),
              document.body,
            )}

          {/* QR modal — portalled to <body> so no backdrop-filter ancestor
              can trap the fixed overlay */}
          {step === "qr" && payment && typeof document !== "undefined" &&
            createPortal(
              (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Scan with your bank or e-wallet app to pay"
              className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-black/75 p-3 py-6 backdrop-blur-md sm:items-center"
              onClick={() => setStep("result")}
            >
              <div
                className="card-xmas mx-auto w-full max-w-[340px] rounded-3xl p-3 text-center"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-2 text-left">
                  <div>
                    <p className="flex items-center gap-1.5 font-display text-lg font-extrabold text-white">
                      <QrCode className="h-5 w-5 text-xmas-blue-light" aria-hidden="true" />
                      {payment.mode === "live" ? "Scan with your bank app" : "Scan with GCash"}
                    </p>
                    <p className="text-xs font-semibold text-white/50">
                      {payment.mode === "live"
                        ? "QR Ph is accepted by GCash, Maya, bank apps and more."
                        : "QR Ph merchant code — confirm the name and number before paying."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep("result")}
                    aria-label="Close QR"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/20 text-white/70 hover:bg-white/10"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-2.5 rounded-2xl border border-white/25 bg-white p-2">
                  {payment.qrImage ? (
                    <Image
                      src={payment.qrImage}
                      alt="QR Ph payment code"
                      width={720}
                      height={720}
                      quality={100}
                      unoptimized
                      className="mx-auto aspect-square w-full max-w-[200px] rounded-lg object-contain sm:max-w-[224px]"
                    />
                  ) : (
                    <div className="mx-auto grid h-56 w-56 place-items-center rounded-xl border-2 border-dashed border-black/15 text-xs font-bold text-black/45">
                      QR image unavailable
                    </div>
                  )}
                </div>

                {/* Merchant name shown so the payer can verify the code under the new DTI name. */}
                <div className="mt-2 rounded-xl border border-white/20 bg-white/[0.07] px-3 py-2">
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-white/40">
                    Merchant
                  </p>
                  <p className="font-display text-sm font-extrabold leading-tight text-white">
                    {SITE.registeredBusinessName}
                  </p>
                  <span className="mt-1 inline-flex w-fit items-center gap-0.5 rounded-full border border-xmas-green/35 bg-xmas-green/15 px-1.5 py-px text-[8px] font-extrabold uppercase tracking-wider text-xmas-green-light">
                    <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
                    DTI Registered
                  </span>
                  <p className="mt-1 text-[9px] font-extrabold uppercase tracking-[0.16em] text-white/40">
                    Owner
                  </p>
                  <p className="text-xs font-bold text-white/85">{GCASH.accountName}</p>
                </div>

                <ol className="mt-2 space-y-0.5 rounded-xl border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-left text-[10px] font-semibold leading-snug text-white/50">
                  <li>1. Open GCash / your bank app → <span className="text-white/80">Scan QR</span>.</li>
                  <li>
                    {payment.mode === "live"
                      ? "2. The amount is already filled in — just confirm it."
                      : "2. Type the amount shown below to pay it."}
                  </li>
                  <li>3. Send the receipt on TikTok after paying.</li>
                </ol>

                <div className="mt-2.5 rounded-xl border border-white/20 bg-gradient-to-r from-xmas-red/85 to-xmas-red-dark/85 px-3 py-1.5 text-white">
                  <p className="text-[9px] font-extrabold uppercase tracking-widest text-white/75">
                    {payment.mode === "live" ? "Amount encoded in the QR" : "Total to pay"}
                  </p>
                  <p className="font-display text-xl font-extrabold">
                    {formatPeso(payment.total)}
                  </p>
                </div>

                {/* Live: the code is generated for this order and already carries
                    this exact amount. Demo: the static merchant code needs it typed. */}
                <p className="mt-1.5 flex items-start gap-1.5 rounded-lg border border-xmas-gold/35 bg-xmas-gold/10 px-2.5 py-1.5 text-left text-[10px] font-semibold leading-snug text-xmas-gold">
                  <TriangleAlert className="mt-px h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>
                    {payment.mode === "live" ? (
                      <>
                        This QR is locked to
                        <strong className="text-white"> {formatPeso(payment.qrAmount ?? payment.total)}</strong>
                        {" "}— scan it and the amount is already filled in.
                      </>
                    ) : (
                      <>
                        This is the merchant QR, so type
                        <strong className="text-white"> {formatPeso(payment.total)}</strong>
                        {" "}in your GCash app to pay it.
                      </>
                    )}
                  </span>
                </p>

                <a
                  href={SITE.tiktokUrl}
                  className="btn-primary mt-2 py-2 text-sm"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  I&apos;ve paid — view my order
                </a>
              </div>
            </div>
              ),
              document.body,
            )}

          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] font-bold text-white/45">
            After paying, send your Order ID to {SITE.tiktokHandle} on TikTok to
            start the pilot.
          </p>
        </div>
      </div>
    </section>
  );
}

function RankCard({
  tab,
  active,
  onSelect,
  label,
  callout,
  rank,
  onRank,
  stars,
  onStars,
  starsLabel,
  resolved,
  accent,
}: {
  tab: "current" | "desired";
  active: boolean;
  onSelect: () => void;
  label: string;
  callout: string;
  rank: RankKey;
  onRank: (rank: RankKey) => void;
  stars: string;
  onStars: (stars: string) => void;
  starsLabel: string;
  resolved: RankInfo;
  accent: "red" | "green";
}) {
  const mythic = isMythicFamily(rank);
  const accentRing =
    accent === "red"
      ? "tab-active tab-active-red"
      : "tab-active tab-active-green";
  const accentText = accent === "red" ? "text-xmas-red" : "text-xmas-green";
  const Icon = tab === "current" ? Flag : Target;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={active}
      aria-label={label}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`glass relative h-full cursor-pointer overflow-hidden p-3 pl-4 transition sm:p-4 sm:pl-5 ${
        active ? accentRing : "hover:border-white/25"
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1 transition ${
          active
            ? accent === "red"
              ? "bg-xmas-red"
              : "bg-xmas-green"
            : "bg-transparent"
        }`}
      />
      {/* Tab header: label on the left, the live resolved rank on the right */}
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <span
            className={`grid h-7 w-7 place-items-center rounded-lg ${
              active ? "bg-white/15" : "bg-white/5"
            } ${accentText}`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-white/60">
            {label}
          </span>
        </span>
        <span
          className={`flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-xs font-extrabold ${accentText}`}
        >
          <span className="relative h-4 w-4 overflow-hidden rounded-full">
            <Image src={resolved.image} alt="" fill sizes="16px" className="object-contain" />
          </span>
          {resolved.name}
        </span>
      </div>

      {/* Callout, then the rank dropdown below it */}
      <p className="mt-3 font-display text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/55">
        {callout}
      </p>
      <div className="relative mt-1.5">
        <select
          id={`${tab}-rank`}
          aria-label={`${label} dropdown`}
          value={rank}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => onRank(e.target.value as RankKey)}
          className="field appearance-none pr-10"
        >
          {RANKS.map((item) => (
            <option key={item.key} value={item.key}>
              {item.dropdownLabel}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45"
          aria-hidden="true"
        />
      </div>

      {/* Stars label, then the star textbox below it */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <label
          htmlFor={`${tab}-stars`}
          className="font-display text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/55"
        >
          {starsLabel}
        </label>
        <span className="text-[10px] font-bold text-white/35">
          {mythic ? "1 – 999 stars" : "0 – 25 stars"}
        </span>
      </div>
      <div className="relative mt-1.5">
        <Star
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-xmas-gold/80"
          aria-hidden="true"
        />
        <input
          id={`${tab}-stars`}
          type="number"
          inputMode="numeric"
          min={0}
          max={999}
          value={stars}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^\d]/g, "").slice(0, 4);
            onStars(raw);
          }}
          placeholder="0"
          className="field pl-9"
        />
      </div>

      <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-white/45">
        <Sparkles className="h-3 w-3 text-xmas-gold/70" aria-hidden="true" />
        Displays as <span className="text-white/80">{resolved.name}</span>
        <span className="text-white/30">·</span>
        <span className="text-white/50">{resolved.stars}</span>
      </p>
    </div>
  );
}
