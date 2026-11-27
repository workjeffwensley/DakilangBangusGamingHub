import fs from "node:fs";

const p = "components/Hero.tsx";
let h = fs.readFileSync(p, "utf8");
const before = h;

const revert = (a, b) => {
  if (!h.includes(a)) throw new Error("revert target not found: " + a.slice(0, 60));
  h = h.replace(a, b);
};

// 1. Avatar halo back to the original tri-colour glow.
revert(
  [
    '              <div className="absolute -inset-2 rounded-full bg-xmas-green/25 opacity-80 blur-xl" />',
    '              <div className="absolute -inset-2 rounded-full bg-[#0b1a33]" />',
  ].join("\n"),
  '              <div className="absolute -inset-2 rounded-full bg-gradient-to-br from-xmas-green/50 via-xmas-blue/40 to-xmas-red/50 opacity-70 blur-lg" />',
);

// 2. Est. 2021 badge back to its original style.
revert(
  'className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/20 bg-[#0b1a33] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-white/60"',
  'className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/25 bg-xmas-green/25 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-xmas-green-light backdrop-blur"',
);

// 3. Eyebrow pill back to the original (with the gold gift icon).
revert(
  [
    '              <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/55">',
    '                <span className="h-1.5 w-1.5 rounded-full bg-xmas-green" aria-hidden="true" />',
    "                Christmas Season Special",
    "              </span>",
  ].join("\n"),
  [
    '              <span className="pill mb-2">',
    '                <Gift className="h-3.5 w-3.5 text-xmas-gold" aria-hidden="true" />',
    "                Christmas Season Special",
    "              </span>",
  ].join("\n"),
);

// 4. Service tags back to their original colours.
revert(
  [
    '                        ? "border-white/10 bg-transparent text-white/40"',
    '                        : "border-white/15 bg-white/[0.07] text-white/85"',
  ].join("\n"),
  [
    '                        ? "border-white/15 bg-white/[0.06] text-white/55"',
    '                        : "border-xmas-green/35 bg-xmas-green/15 text-xmas-green-light"',
  ].join("\n"),
);

// 5. Trust tile icons back to original.
revert(
  '                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-xmas-green">',
  '                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-xmas-green/40 bg-xmas-green/15 text-xmas-green-light">',
);

// 6. Restore the Gift import (removed earlier).
h = h.replace("import {\n  BadgeCheck,", "import {\n  BadgeCheck,\n  Gift,");

fs.writeFileSync(p, h);
console.log("hero reverted (title kept):", before !== h);
