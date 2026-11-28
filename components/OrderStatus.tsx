"use client";

import { useCallback, useEffect, useState } from "react";
import { readJson } from "@/lib/http";

type Props = {
  reference: string;
  initialStatus: "pending" | "paid" | "cancelled";
  method: "gcash" | "qrph";
  demo: boolean;
};

export default function OrderStatus({ reference, initialStatus, method, demo }: Props) {
  const [status, setStatus] = useState(initialStatus);
  const [checking, setChecking] = useState(false);
  const [copied, setCopied] = useState(false);

  const refresh = useCallback(
    async (markDemoPaid = false) => {
      setChecking(true);
      try {
        const url = `/api/orders/${reference}${markDemoPaid ? "?demoPaid=1" : ""}`;
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) return;
        const result = await readJson<{
          order?: { status?: "pending" | "paid" | "cancelled" };
        }>(res);
        if (!result.ok) return;
        const data = result.data;
        if (data.order?.status) setStatus(data.order.status);
      } finally {
        setChecking(false);
      }
    },
    [reference],
  );

  // While pending, poll so the badge flips to PAID when the webhook lands.
  useEffect(() => {
    if (status !== "pending") return;
    const id = setInterval(() => refresh(false), 12000);
    return () => clearInterval(id);
  }, [status, refresh]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const paid = status === "paid";

  return (
    <div className="mt-3 space-y-2">
      <div
        className={`flex items-center gap-2 rounded-2xl border-2 px-3 py-2.5 ${
          paid
            ? "border-xmas-green/40 bg-xmas-green/15"
            : "border-xmas-gold/40 bg-xmas-gold/10"
        }`}
      >
        <span
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-extrabold text-white ${
            paid ? "bg-xmas-green" : "bg-xmas-gold text-white"
          }`}
        >
          {paid ? "✓" : "…"}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-extrabold leading-tight text-white">
            {paid ? "Payment confirmed — pilot queued!" : "Waiting for payment"}
          </p>
          <p className="text-[11px] font-bold text-white/50">
            {paid
              ? "Send your Order ID on TikTok to start."
              : `Checking ${method === "gcash" ? "GCash" : "QR Ph"} status automatically.`}
          </p>
        </div>
      </div>

      <div className="flex items-stretch gap-2">
        <div className="min-w-0 flex-1 rounded-xl border-2 border-white/15 glass px-3 py-2">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/40">
            Order ID
          </p>
          <p className="truncate font-mono text-lg font-extrabold tracking-wider text-xmas-red">
            {reference}
          </p>
        </div>
        <button
          type="button"
          onClick={copy}
          className="shrink-0 rounded-xl bg-xmas-green px-3 font-display text-xs font-extrabold text-white shadow-[0_3px_0_0_#0e4a28]"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => refresh(false)}
          disabled={checking || paid}
          className="rounded-xl border-2 border-white/20 bg-white/5 px-3 py-1.5 text-xs font-extrabold text-white disabled:opacity-50"
        >
          {checking ? "Checking…" : "Refresh status"}
        </button>

        {demo && !paid && (
          <button
            type="button"
            onClick={() => refresh(true)}
            className="rounded-xl border-2 border-xmas-blue/40 bg-xmas-blue/10 px-3 py-1.5 text-xs font-extrabold text-xmas-blue"
          >
            Demo: mark as paid
          </button>
        )}
      </div>

      {demo && (
        <p className="rounded-lg bg-xmas-blue/10 px-2.5 py-1.5 text-[10px] font-bold leading-snug text-xmas-blue/80">
          Demo mode — no PayMongo key found. Add PAYMONGO_SECRET_KEY to accept
          real GCash / QR Ph payments.
        </p>
      )}
    </div>
  );
}
