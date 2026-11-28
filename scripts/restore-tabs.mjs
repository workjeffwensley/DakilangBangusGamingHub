import fs from "node:fs";

const p = "components/Hero.tsx";
let h = fs.readFileSync(p, "utf8");
const before = h;

const oldList = [
  "              {/* Plain highlighted text — no pill borders */}",
  '              <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-display text-xs font-extrabold sm:justify-start sm:text-[13px]">',
  "                {SITE.services.map((service, i) => (",
  '                  <li key={service.label} className="inline-flex items-center gap-1.5">',
  '                    {i > 0 && (',
  '                      <span className="text-white/25" aria-hidden="true">',
  "                        ·",
  "                      </span>",
  "                    )}",
  "                    <span",
  "                      className={",
  "                        service.soon",
  '                          ? "text-white/45"',
  '                          : "text-xmas-green-light drop-shadow-[0_0_12px_rgba(46,230,166,0.45)]"',
  "                      }",
  "                    >",
  "                      {service.label}",
  "                    </span>",
  "                    {service.soon && (",
  '                      <span className="text-[9px] font-extrabold uppercase tracking-wider text-white/30">',
  "                        (soon)",
  "                      </span>",
  "                    )}",
  "                  </li>",
  "                ))}",
  "              </ul>",
].join("\n");

const newList = [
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
  "                    <span className=\"truncate\">{service.label}</span>",
  "                    {service.soon && (",
  '                      <span className="shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-1.5 py-px text-[8px] font-extrabold uppercase tracking-wider text-white/40">',
  "                        soon",
  "                      </span>",
  "                    )}",
  "                  </li>",
  "                ))}",
  "              </ul>",
].join("\n");

if (!h.includes(oldList)) throw new Error("services list not found");
h = h.replace(oldList, newList);

fs.writeFileSync(p, h);
console.log("changed:", before !== h);
