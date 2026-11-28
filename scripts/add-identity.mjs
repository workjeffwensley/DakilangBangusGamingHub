import fs from "node:fs";

const p = "components/Calculator.tsx";
let c = fs.readFileSync(p, "utf8");
const before = c;

// ── 1. Repair UTF-8 mangled by an earlier here-string write ───────────────
c = c.split("\u00e2\u20ac\u00a6").join("\u2026"); // …
c = c.split("\u00e2\u20ac\u201d").join("\u2014"); // —
c = c.split("\u00e2\u20ac\u2122").join("\u2019"); // ’

// ── 2. Merchant identity directly under the QR image ─────────────────────
const anchor = [
  "                <div className=\"mt-2.5 rounded-2xl border border-white/25 bg-white p-2\">",
].join("\n");

const withDetails = [
  "                <div className=\"mt-2.5 rounded-2xl border border-white/25 bg-white p-2\">",
].join("\n");

if (!c.includes("const GCASH_QR_IMAGE") && !c.includes("payment.qrImage ? (")) {
  throw new Error("qr image block not found");
}

// Insert the identity card right after the white QR container closes.
const qrContainerEnd = [
  "                  )}",
  "                </div>",
  "",
  "                <ol className=\"mt-2 space-y-0.5 rounded-xl border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-left text-[10px] font-semibold leading-snug text-white/50\">",
].join("\n");

const identity = [
  "                  )}",
  "                </div>",
  "",
  "                {/* Who the money goes to — proves the QR is the real merchant */}",
  "                <div className=\"mt-2 rounded-xl border border-white/20 bg-white/[0.07] px-3 py-2\">",
  "                  <p className=\"text-[9px] font-extrabold uppercase tracking-[0.16em] text-white/40\">",
  "                    Account Name",
  "                  </p>",
  "                  <p className=\"font-display text-sm font-extrabold leading-tight text-white\">",
  "                    {GCASH.accountName}",
  "                  </p>",
  "                  <p className=\"mt-1 text-[9px] font-extrabold uppercase tracking-[0.16em] text-white/40\">",
  "                    GCash Number",
  "                  </p>",
  "                  <p className=\"flex items-center gap-1.5 font-display text-sm font-extrabold tracking-wide text-xmas-green-light\">",
  "                    {GCASH.accountNumber}",
  "                    <span className=\"inline-flex items-center gap-0.5 rounded-full border border-xmas-green/35 bg-xmas-green/15 px-1.5 py-px text-[8px] font-extrabold uppercase tracking-wider text-xmas-green-light\">",
  "                      <ShieldCheck className=\"h-2.5 w-2.5\" aria-hidden=\"true\" />",
  "                      Verified",
  "                    </span>",
  "                  </p>",
  "                </div>",
  "",
  "                <ol className=\"mt-2 space-y-0.5 rounded-xl border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-left text-[10px] font-semibold leading-snug text-white/50\">",
].join("\n");

if (!c.includes(qrContainerEnd)) throw new Error("qr container end not found");
c = c.replace(qrContainerEnd, identity);

// Import GCASH config
c = c.replace('import { PAYMENTS, SITE } from "@/lib/site";', 'import { GCASH, PAYMENTS, SITE } from "@/lib/site";');

fs.writeFileSync(p, c);
console.log("changed:", before !== c);
