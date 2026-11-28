import fs from "node:fs";

const p = "components/Hero.tsx";
let h = fs.readFileSync(p, "utf8");
const before = h;

// ── 1. Service tabs: restore icons with the text ──────────────────────────
const oldList = [
  "              {/* Three bordered service tabs */}",
  '              <ul className="mt-3 grid gap-1.5 sm:grid-cols-3">',
  "                {SITE.services.map((service) => (",
  "                  <li",
  "                    key={service.label}",
  "                    className={",
  "                      service.soon",
  '                        ? "flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-2.5 py-2 text-center font-display text-xs font-extrabold text-white/50 sm:text-[12px]"',
  '                        : "flex items-center justify-center gap-1.5 rounded-xl border border-xmas-green/45 bg-xmas-green/15 px-2.5 py-2 text-center font-display text-xs font-extrabold text-xmas-green-light shadow-[0_0_20px_-6px_rgba(46,230,166,0.7)] sm:text-[12px]"',
  "                    }",
  "                  >",
  '                    <span className="truncate">{service.label}</span>',
  "                    {service.soon && (",
  '                      <span className="shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-1.5 py-px text-[8px] font-extrabold uppercase tracking-wider text-white/40">',
  "                        soon",
  "                      </span>",
  "                    )}",
  "                  </li>",
  "                ))}",
  "              </ul>",
].join("\n");

const newList = [
  "              {/* Three service tabs, each with an icon */}",
  '              <ul className="mt-3 grid gap-1.5 sm:grid-cols-3">',
  "                {SITE.services.map((service) => {",
  "                  const ServiceIcon = SERVICE_ICONS[service.label] ?? Sparkles;",
  "                  return (",
  "                    <li",
  "                      key={service.label}",
  "                      className={",
  "                        service.soon",
  '                          ? "flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-2.5 py-2 text-center font-display text-xs font-extrabold text-white/50 sm:text-[12px]"',
  '                          : "flex items-center justify-center gap-1.5 rounded-xl border border-xmas-green/45 bg-xmas-green/15 px-2.5 py-2 text-center font-display text-xs font-extrabold text-xmas-green-light shadow-[0_0_20px_-6px_rgba(46,230,166,0.7)] sm:text-[12px]"',
  "                      }",
  "                    >",
  "                      <ServiceIcon className=\"h-3.5 w-3.5 shrink-0\" aria-hidden=\"true\" />",
  '                      <span className="truncate">{service.label}</span>',
  "                      {service.soon && (",
  '                        <span className="shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-1.5 py-px text-[8px] font-extrabold uppercase tracking-wider text-white/40">',
  "                          soon",
  "                        </span>",
  "                      )}",
  "                    </li>",
  "                  );",
  "                })}",
  "              </ul>",
].join("\n");

if (!h.includes(oldList)) throw new Error("service list not found");
h = h.replace(oldList, newList);

// ── 2. Trust row: one row, static info (no button-like affordance) ────────
const oldTrust = [
  '          <div className="mt-5 grid gap-2 sm:grid-cols-3">',
  "            {SITE.trustPoints.map((point, i) => {",
  "              const Icon = TRUST_ICONS[i] ?? BadgeCheck;",
  "              return (",
  "                <div",
  "                  key={point}",
  '                  className="tile flex items-center justify-center gap-2 px-3 py-2.5 text-center text-[13px] font-extrabold text-white/85 sm:justify-start sm:text-left"',
  "                >",
].join("\n");

const newTrust = [
  "          {/* Static trust markers — deliberately NOT button-styled so nobody",
  "              expects to click them. Three in one row, with separators. */}",
  '          <ul className="mt-5 grid grid-cols-1 gap-x-3 gap-y-1 border-y border-white/10 py-2.5 sm:grid-cols-3">',
  "            {SITE.trustPoints.map((point, i) => {",
  "              const Icon = TRUST_ICONS[i] ?? BadgeCheck;",
  "              return (",
  "                <li",
  "                  key={point}",
  '                  className="flex select-none items-center justify-center gap-1.5 px-1 text-center text-[12px] font-bold leading-snug text-white/70 sm:justify-center sm:text-[11px]"',
  "                >",
].join("\n");

if (!h.includes(oldTrust)) throw new Error("trust block not found");
h = h.replace(oldTrust, newTrust);

// Icon: plain, no circle chrome (circles read as clickable affordances).
h = h.replace(
  [
    '                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-xmas-green/40 bg-xmas-green/15 text-xmas-green-light">',
    '                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />',
    "                  </span>",
    "                  {point}",
    "                </div>",
  ].join("\n"),
  [
    '                  <Icon className="h-3.5 w-3.5 shrink-0 text-xmas-green" aria-hidden="true" />',
    "                  <span>{point}</span>",
    "                </li>",
  ].join("\n"),
);

// Close the trust list as <ul>
h = h.replace(
  [
    "              );",
    "            })}",
    "          </div>",
    "",
    '          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-center">',
  ].join("\n"),
  [
    "              );",
    "            })}",
    "          </ul>",
    "",
    '          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-center">',
  ].join("\n"),
);

// ── 3. Icons for the three service tabs ──────────────────────────────────
h = h.replace(
  "const TRUST_ICONS = [ShieldCheck, Zap, BadgeCheck] as const;",
  [
    "const TRUST_ICONS = [ShieldCheck, Zap, BadgeCheck] as const;",
    "",
    "/** One icon per service, keyed by label. */",
    "const SERVICE_ICONS: Record<string, typeof Sparkles> = {",
    '  "Pilot Service": Swords,',
    '  "Tournament Rental Lobby": Trophy,',
    '  "Top-up Diamond": Gem,',
    "};",
  ].join("\n"),
);

// Imports
h = h.replace("import {\n  BadgeCheck,", "import {\n  BadgeCheck,\n  Gem,");

fs.writeFileSync(p, h);
console.log("changed:", before !== h);
