import fs from "node:fs";

// ── 1. Hero title back to the original Christmas treatment ────────────────
const p = "components/Hero.tsx";
let h = fs.readFileSync(p, "utf8");
const before = h;

h = h.replace(
  [
    '              <h1 className="font-display text-3xl font-extrabold leading-[1.06] tracking-tight sm:text-[3.25rem]">',
    '                <span className="title-primary block">Dakilang Bangus</span>',
    '                <span className="title-accent mt-0.5 flex items-center justify-center gap-2.5 sm:justify-start">',
    '                  <span className="hidden h-px w-7 bg-gradient-to-r from-transparent to-[#e8b96a]/70 sm:block" />',
    "                  Gaming Hub",
    "                </span>",
    "              </h1>",
  ].join("\n"),
  [
    '              <h1 className="font-display text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">',
    '                <span className="gradient-title">Dakilang Bangus</span>',
    '                <span className="mt-0.5 block text-xmas-red">Gaming Hub</span>',
    "              </h1>",
  ].join("\n"),
);

if (!h.includes("gradient-title")) throw new Error("title revert failed");
fs.writeFileSync(p, h);
console.log("hero title restored:", before !== h);

// ── 2. CSS: restore the original .gradient-title rule ─────────────────────
let css = fs.readFileSync("app/globals.css", "utf8");
const cssBefore = css;

const current = `/* Two-tone brand lockup: warm ivory for the name, muted gold for the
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

const original = `.gradient-title {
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

if (!css.includes(current)) throw new Error("css block not found");
css = css.replace(current, original);
fs.writeFileSync("app/globals.css", css);
console.log("css restored:", cssBefore !== css);
