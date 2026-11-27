import fs from "node:fs";

// ── 1. CSS: replace the 4-stop rainbow title with a clean two-tone system ──
let css = fs.readFileSync("app/globals.css", "utf8");
const cssBefore = css;

const oldTitle = `.gradient-title {
    display: inline-block;
    width: fit-content;
    max-width: 100%;
    background-image: linear-gradient(
      100deg,
      #ffffff 0%,
      #b9ffe4 32%,
      #9fc4ff 62%,
      #ffc2d1 100%
    );
    background-size: 100% 100%;
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    color: transparent;
  }`;

const newTitle = `/* Two-tone brand lockup: warm ivory for the name, muted gold for the
     qualifier. No rainbow — one accent colour, used once. */
  .title-primary {
    color: #fdfcf8;
    text-shadow:
      0 1px 0 rgba(255, 255, 255, 0.22),
      0 18px 40px rgba(0, 0, 0, 0.45);
  }

  .title-accent {
    background-image: linear-gradient(180deg, #ffe6b0 0%, #e8b96a 100%);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    color: transparent;
    filter: drop-shadow(0 2px 10px rgba(232, 185, 106, 0.28));
  }`;

if (!css.includes(oldTitle)) throw new Error("gradient-title block not found");
css = css.replace(oldTitle, newTitle);
fs.writeFileSync("app/globals.css", css);
console.log("css changed:", cssBefore !== css);

// ── 2. Hero: restrained colours ───────────────────────────────────────────
let h = fs.readFileSync("components/Hero.tsx", "utf8");
const hBefore = h;

// Avatar halo: single brand green, not a green→blue→red swirl.
h = h.replace(
  '              <div className="absolute -inset-2 rounded-full bg-gradient-to-br from-xmas-green/50 via-xmas-blue/40 to-xmas-red/50 opacity-70 blur-lg" />',
  [
    '              <div className="absolute -inset-2 rounded-full bg-xmas-green/25 opacity-80 blur-xl" />',
    '              <div className="absolute -inset-2 rounded-full bg-[#0b1a33]" />',
  ].join("\n"),
);

// Title: ivory + single gold accent.
h = h.replace(
  [
    '              <h1 className="font-display text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">',
    '                <span className="gradient-title">Dakilang Bangus</span>',
    '                <span className="mt-0.5 block text-xmas-red">Gaming Hub</span>',
    "              </h1>",
  ].join("\n"),
  [
    '              <h1 className="font-display text-3xl font-extrabold leading-[1.06] tracking-tight sm:text-[3.25rem]">',
    '                <span className="title-primary block">Dakilang Bangus</span>',
    '                <span className="title-accent mt-0.5 flex items-center justify-center gap-2.5 sm:justify-start">',
    '                  <span className="hidden h-px w-7 bg-gradient-to-r from-transparent to-[#e8b96a]/70 sm:block" />',
    "                  Gaming Hub",
    "                </span>",
    "              </h1>",
  ].join("\n"),
);

// Eyebrow: neutral chrome instead of a gift emoji in gold.
h = h.replace(
  [
    '              <span className="pill mb-2">',
    '                <Gift className="h-3.5 w-3.5 text-xmas-gold" aria-hidden="true" />',
    "                Christmas Season Special",
    "              </span>",
  ].join("\n"),
  [
    '              <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/55">',
    '                <span className="h-1.5 w-1.5 rounded-full bg-xmas-green" aria-hidden="true" />',
    "                Christmas Season Special",
    "              </span>",
  ].join("\n"),
);

// Service tags: one quiet style; "soon" simply dimmer.
h = h.replace(
  [
    '                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-display text-xs font-extrabold sm:text-[13px] ${',
    '                      service.soon',
    '                        ? "border-white/15 bg-white/[0.06] text-white/55"',
    '                        : "border-xmas-green/35 bg-xmas-green/15 text-xmas-green-light"',
    "                    }`}",
  ].join("\n"),
  [
    '                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-display text-xs font-extrabold sm:text-[13px] ${',
    '                      service.soon',
    '                        ? "border-white/10 bg-transparent text-white/40"',
    '                        : "border-white/15 bg-white/[0.07] text-white/85"',
    "                    }`}",
  ].join("\n"),
);

// The transition dot between services was a coloured sparkle.
h = h.replace(
  '                    {i > 0 && (\n                      <Sparkles className="h-3 w-3 text-xmas-red" aria-hidden="true" />\n                    )}',
  '                    {i > 0 && <span className="h-1 w-1 rounded-full bg-white/25" aria-hidden="true" />}',
);

// Est. 2021 badge: neutral, sits on the avatar.
h = h.replace(
  'className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/25 bg-xmas-green/25 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-xmas-green-light backdrop-blur"',
  'className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/20 bg-[#0b1a33] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-white/60"',
);

// Trust tiles: monochrome icons with a single green tick accent.
h = h.replace(
  '                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-xmas-green/40 bg-xmas-green/15 text-xmas-green-light">',
  '                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-xmas-green">',
);

fs.writeFileSync("components/Hero.tsx", h);
console.log("hero changed:", hBefore !== h);
