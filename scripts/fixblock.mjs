import fs from "node:fs";

const p = "components/Calculator.tsx";
const lines = fs.readFileSync(p, "utf8").split(/\r?\n/);

// Replace the malformed GCash block (1-based lines 471-508) with a clean one.
const startIdx = 470; // 0-based index of line 471
const endIdx = 508; // 0-based index of line 509 (exclusive)

const block = [
  "            {/* GCash stays disabled until the PayMongo checkout is live */}",
  "            <button",
  '              type="button"',
  '              onClick={() => PAYMENTS.gcash && pay("gcash")}',
  "              disabled={!PAYMENTS.gcash || !canPay}",
  "              aria-disabled={!PAYMENTS.gcash || !canPay}",
  "              title={",
  "                PAYMENTS.gcash",
  "                  ? undefined",
  '                  : "GCash checkout is coming soon - please pay with QR Code for now."',
  "              }",
  "              className={",
  "                PAYMENTS.gcash",
  '                  ? "btn-primary text-base sm:text-lg"',
  '                  : "flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/[0.04] px-5 py-3 font-display text-base font-extrabold text-white/40 sm:text-lg"',
  "              }",
  "            >",
  "              <span",
  "                className={",
  "                  PAYMENTS.gcash",
  '                    ? "grid h-6 w-6 place-items-center rounded-full bg-white text-xs font-extrabold text-xmas-blue"',
  '                    : "grid h-6 w-6 place-items-center rounded-full bg-white/10 text-xs font-extrabold text-white/40"',
  "                }",
  "              >",
  "                G",
  "              </span>",
  "              {PAYMENTS.gcash",
  '                ? busy === "gcash"',
  '                  ? "Opening GCash..."',
  '                  : "Pay with GCash"',
  '                : "Pay with GCash (soon)"}',
  '              {PAYMENTS.gcash && <ArrowRight className="h-4 w-4" aria-hidden="true" />}',
  "              {!PAYMENTS.gcash && (",
  '                <span className="rounded-full border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-white/45">',
  "                  soon",
  "                </span>",
  "              )}",
  "            </button>",
  "",
  "            <button",
  '              type="button"',
  '              onClick={() => pay("qrph")}',
  "              disabled={!canPay}",
  '              className="btn-secondary text-sm sm:text-base"',
  "            >",
  '              <QrCode className="h-4 w-4" aria-hidden="true" />',
  '              {busy === "qrph" ? "Preparing QR..." : "Pay with QR Code (QR Ph)"}',
  "            </button>",
];

const out = [...lines.slice(0, startIdx), ...block, ...lines.slice(endIdx)];
let s = out.join("\n");

// Repair any mojibake left by earlier here-string writes.
s = s.split("\u00e2\u20ac\u201d").join("\u2014");
s = s.split("\u00e2\u20ac\u00a6").join("\u2026");
s = s.split("\u00e2\u20ac\u2122").join("\u2019");

fs.writeFileSync(p, s);
console.log("block replaced");
