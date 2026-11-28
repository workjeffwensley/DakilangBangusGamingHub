import fs from "node:fs";

const p = "components/Calculator.tsx";
let c = fs.readFileSync(p, "utf8");
const before = c;

// ── 1. Repair any remaining UTF-8 mangling ────────────────────────────────
c = c.split("\u00e2\u20ac\u00a6").join("\u2026"); // …
c = c.split("\u00e2\u20ac\u201d").join("\u2014"); // —
c = c.split("\u00e2\u20ac\u2122").join("\u2019"); // ’
c = c.split("\u00e2\u2020\u2019").join("\u2192"); // →
c = c.replace(/\u00e2\u2020\u2019/g, "\u2192");

// ── 2. Title + subtitle: this is GCash, not QR Ph ─────────────────────────
c = c.replace(
  'aria-label="Scan to pay with QR Ph"',
  'aria-label="Scan with GCash to pay"',
);

const oldHeader = [
  '                      <QrCode className="h-5 w-5 text-xmas-blue-light" aria-hidden="true" />',
  "                      Scan to pay with QR Ph",
  "                    </p>",
  '                    <p className="text-xs font-semibold text-white/50">',
  "                      Open GCash and scan to pay.",
  "                    </p>",
].join("\n");

const newHeader = [
  '                      <QrCode className="h-5 w-5 text-xmas-blue-light" aria-hidden="true" />',
  "                      Scan with GCash to pay",
  "                    </p>",
  '                    <p className="text-xs font-semibold text-white/50">',
  "                      Confirm the name and number below before paying.",
  "                    </p>",
].join("\n");

if (!c.includes(oldHeader)) throw new Error("modal header not found");
c = c.replace(oldHeader, newHeader);

// ── 3. Steps: make the exact amount impossible to miss ────────────────────
const oldSteps = [
  '                  <li>1. Open GCash \u2192 <span className="text-white/80">Scan QR</span> (or any QR Ph app).</li>',
  '                  <li>2. Pay exactly <span className="text-white/80">{formatPeso(payment.total)}</span>.</li>',
  "                  <li>3. Send the receipt + Order ID on TikTok.</li>",
].join("\n");

const newSteps = [
  '                  <li>1. Open GCash \u2192 <span className="text-white/80">Scan QR</span>.</li>',
  "                  <li>2. If the amount is blank or wrong, type it yourself.</li>",
  "                  <li>3. Send the receipt + Order ID on TikTok.</li>",
].join("\n");

if (c.includes(oldSteps)) c = c.replace(oldSteps, newSteps);

// ── 4. Loud amount warning under the total ────────────────────────────────
const totalBlock = [
  '                <div className="mt-2.5 rounded-xl border border-white/20 bg-gradient-to-r from-xmas-red/85 to-xmas-red-dark/85 px-3 py-1.5 text-white">',
  '                  <p className="text-[9px] font-extrabold uppercase tracking-widest text-white/75">',
  "                    Total to pay",
  "                  </p>",
  '                  <p className="font-display text-xl font-extrabold">',
  "                    {formatPeso(payment.total)}",
  "                  </p>",
  "                </div>",
].join("\n");

const warning = [
  totalBlock,
  "",
  "                {/* The QR carries a fixed amount, so the customer must check it */}",
  '                <p className="mt-1.5 flex items-start gap-1.5 rounded-lg border border-xmas-gold/35 bg-xmas-gold/10 px-2.5 py-1.5 text-left text-[10px] font-semibold leading-snug text-xmas-gold">',
  '                  <TriangleAlert className="mt-px h-3 w-3 shrink-0" aria-hidden="true" />',
  "                  <span>",
  "                    Your GCash app may show a different amount. Send exactly",
  "                    <strong className=\"text-white\"> {formatPeso(payment.total)}</strong>,",
  "                    otherwise your order will not be processed.",
  "                  </span>",
  "                </p>",
].join("\n");

if (!c.includes(totalBlock)) throw new Error("total block not found");
c = c.replace(totalBlock, warning);

fs.writeFileSync(p, c);
console.log("changed:", before !== c);
console.log("mojibake left:", (c.match(/\u00e2/g) || []).length);
