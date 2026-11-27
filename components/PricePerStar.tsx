import Image from "next/image";
import { Gamepad2, Tag } from "lucide-react";
import { PRICE_TABLE, RANKS, formatPeso, HERO_SPAM_PER_STAR } from "@/lib/pricing";
import Reveal from "./Reveal";

export default function PricePerStar() {
  return (
    <section id="prices" className="relative px-3 py-8 sm:px-5">
      <div className="mx-auto max-w-4xl">
        <Reveal className="mb-4 text-center">
          <span className="pill">
            <Tag className="h-3.5 w-3.5 text-xmas-green-light" aria-hidden="true" />
            Price List
          </span>
          <h2 className="heading-claus mt-2 text-2xl sm:text-4xl">Price Per Star</h2>
          <p className="mx-auto mt-1 max-w-lg text-sm font-bold text-white/55">
            One price per star, per rank. No hidden fees — what you compute is
            what you pay.
          </p>
        </Reveal>

        <Reveal className="card-xmas p-4 pt-7 sm:p-6 sm:pt-8" delay={1}>
          <ul className="grid gap-2.5 sm:gap-3">
            {RANKS.map((rank) => (
              <li
                key={rank.key}
                className="tile group flex items-center gap-3 px-3 py-2.5 sm:px-4 sm:py-3"
              >
                <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-white/5 sm:h-12 sm:w-12">
                  <Image
                    src={rank.image}
                    alt={`${rank.name} rank icon`}
                    fill
                    sizes="48px"
                    className="object-contain p-0.5 transition-transform duration-300 group-hover:scale-110"
                  />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-base font-extrabold text-white sm:text-lg">
                    {rank.name}
                    <span className="ml-1.5 text-xs font-semibold text-white/40 sm:text-sm">
                      per star
                    </span>
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-1.5">
                    <span className="chip">{rank.stars}</span>
                  </span>
                </span>

                <span className="shrink-0 rounded-xl border border-white/20 bg-gradient-to-r from-xmas-red/85 to-xmas-red-dark/85 px-3 py-1.5 font-display text-base font-extrabold text-white shadow-[0_10px_24px_-14px_rgba(255,77,109,0.9)] sm:px-4 sm:text-xl">
                  {formatPeso(PRICE_TABLE[rank.key])}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-col items-center justify-between gap-2 rounded-2xl border border-dashed border-xmas-blue/40 bg-xmas-blue/10 px-3 py-3 sm:flex-row sm:px-4">
            <div className="flex items-center gap-2.5 text-center sm:text-left">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-xmas-blue/40 bg-xmas-blue/20 text-xmas-blue-light">
                <Gamepad2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-sm font-extrabold text-white">
                  ADD HERO SPAM
                </p>
                <p className="text-xs font-semibold text-white/45">
                  Optional — pick the hero your pilot will only play
                </p>
              </div>
            </div>
            <span className="rounded-xl border border-white/20 bg-xmas-blue/25 px-3 py-1.5 font-display text-sm font-extrabold text-xmas-blue-light sm:text-base">
              +{formatPeso(HERO_SPAM_PER_STAR)}/star
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
