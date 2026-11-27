import fs from "node:fs";

// ── 1. A single switch, so enabling GCash later is a one-line change ───────
let site = fs.readFileSync("lib/site.ts", "utf8");
const siteBefore = site;

site = site.replace(
  "export const SITE = {",
  [
    "/**",
    " * Payment feature flags. Flip gcash to true once your PayMongo GCash",
    " * checkout is live — the button, copy and guard all follow it.",
    " */",
    "export const PAYMENTS = {",
    "  gcash: false,",
    "  qrph: true,",
    "};",
    "",
    "export const SITE = {",
  ].join("\n"),
);
fs.writeFileSync("lib/site.ts", site);
console.log("site changed:", siteBefore !== site);

// ── 2. Calculator: disabled GCash button with a clear "soon" state ────────
let c = fs.readFileSync("components/Calculator.tsx", "utf8");
const cBefore = c;

c = c.replace(
  'import { SITE } from "@/lib/site";',
  'import { PAYMENTS, SITE } from "@/lib/site";',
);

const oldButton = [
  '      <button',
  '        type="button"',
  '        onClick={() => pay("gcash")}',
  "        disabled={!canPay}",
  '        className="btn-primary text-base sm:text-lg"',
  "      >",
  '        <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-xs font-extrabold text-xmas-blue">',
  "          G",
  "        </span>",
  '        {busy === "gcash" ? "Opening GCash…" : "Pay with GCash"}',
  '        <ArrowRight className="h-4 w-4" aria-hidden="true" />',
  "      </button>",
].join("\n");

const newButton = [
  "      {/* GCash stays disabled until the PayMongo checkout is live */}",
  "      <button",
  '        type="button"',
  '        onClick={() => PAYMENTS.gcash && pay("gcash")}',
  "        disabled={!PAYMENTS.gcash || !canPay}",
  "        aria-disabled={!PAYMENTS.gcash || !canPay}",
  "        title=",
  "          PAYMENTS.gcash",
  "            ? undefined",
  '            : "GCash checkout is coming soon — please pay with QR Code for now."',
  "        className={",
  "          PAYMENTS.gcash",
  "            ? \"btn-primary text-base sm:text-lg\"",
  '            : "flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/[0.04] px-5 py-3 font-display text-base font-extrabold text-white/40 sm:text-lg"',
  "        }",
  "      >",
  "        <span",
  "          className={",
  "            PAYMENTS.gcash",
  '              ? "grid h-6 w-6 place-items-center rounded-full bg-white text-xs font-extrabold text-xmas-blue"',
  '              : "grid h-6 w-6 place-items-center rounded-full bg-white/10 text-xs font-extrabold text-white/40"',
  "          }",
  "        >",
  "          G",
  "        </span>",
  "        {PAYMENTS.gcash",
  '          ? busy === "gcash"',
  '            ? "Opening GCash…"',
  '            : "Pay with GCash"',
  '          : "Pay with GCash (soon)"}',
  '        {PAYMENTS.gcash && <ArrowRight className="h-4 w-4" aria-hidden="true" />}',
  "        {!PAYMENTS.gcash && (",
  '          <span className="rounded-full border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-white/45">',
  "            soon",
  "          </span>",
  "        )}",
  "      </button>",
].join("\n");

if (!c.includes(oldButton)) throw new Error("gcash button not found");
c = c.replace(oldButton, newButton);

// Point customers at the method that works right now.
const errorAnchor = "      {(error || heroRequired || identityMissing) && (";
const notice = [
  "      {!PAYMENTS.gcash && (",
  "        <p className=\"flex items-start gap-1.5 rounded-lg border border-xmas-blue/25 bg-xmas-blue/10 px-3 py-2 text-[11px] font-semibold leading-snug text-xmas-blue-light\">",
  "          <Info className=\"mt-px h-3.5 w-3.5 shrink-0\" aria-hidden=\"true\" />",
  "          <span>GCash checkout is coming soon. For now, pay with <strong className=\"text-white\">QR Code (QR Ph)</strong> — it works with GCash too.</span>",
  "        </p>",
  "      )}",
  "",
  errorAnchor,
].join("\n");

if (!c.includes(errorAnchor)) throw new Error("error anchor not found");
c = c.replace(errorAnchor, notice);

fs.writeFileSync("components/Calculator.tsx", c);
console.log("calculator changed:", cBefore !== c);
