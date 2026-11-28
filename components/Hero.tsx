import Image from "next/image";
import {
  BadgeCheck,
  Gem,
  Gift,
  Clock,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from "lucide-react";
import { SITE } from "@/lib/site";
import ChristmasLights from "./ChristmasLights";
import Reveal from "./Reveal";

const TRUST_ICONS = [ShieldCheck, Zap, BadgeCheck] as const;

/** One icon per service, keyed by label. */
const SERVICE_ICONS: Record<string, typeof Sparkles> = {
  "Pilot Service": Swords,
  "Tournament Rental Lobby": Trophy,
  "Top-up Diamond": Gem,
};

export default function Hero() {
  return (
    <section id="top" className="relative px-3 pb-8 pt-20 sm:px-5 sm:pt-24">
      <ChristmasLights count={16} />

      <div className="mx-auto max-w-5xl">
        <Reveal className="card-xmas px-4 pb-6 pt-7 sm:px-8 sm:pb-8">
          <div className="relative flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:text-left">
            <div className="relative shrink-0">
              <div className="absolute -inset-2 rounded-full bg-gradient-to-br from-xmas-green/50 via-xmas-blue/40 to-xmas-red/50 opacity-70 blur-lg" />
              <div className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-white/40 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.9)] sm:h-32 sm:w-32">
                <Image
                  src={SITE.avatar}
                  alt="Dakilang Bangus avatar"
                  fill
                  sizes="(max-width: 640px) 96px, 128px"
                  className="object-cover"
                  priority
                />
              </div>
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/25 bg-xmas-green/25 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-xmas-green-light backdrop-blur">
                Est. 2021
              </span>
            </div>

            <div className="min-w-0">
              <span className="pill mb-2">
                <Gift className="h-3.5 w-3.5 text-xmas-gold" aria-hidden="true" />
                Christmas Season Special
              </span>
              <h1 className="font-display text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
                <span className="gradient-title">Dakilang Bangus</span>
                <span className="mt-0.5 block text-xmas-red">Gaming Hub</span>
              </h1>
              {/* Three service tabs, each with an icon */}
              <ul className="mt-3 grid gap-1.5 sm:grid-cols-3">
                {SITE.services.map((service) => {
                  const ServiceIcon = SERVICE_ICONS[service.label] ?? Sparkles;
                  return (
                    <li
                      key={service.label}
                      className={
                        service.soon
                          ? "flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-2.5 py-2 text-center font-display text-xs font-extrabold text-white/50 sm:text-[12px]"
                          : "flex items-center justify-center gap-1.5 rounded-xl border border-xmas-green/45 bg-xmas-green/15 px-2.5 py-2 text-center font-display text-xs font-extrabold text-xmas-green-light shadow-[0_0_20px_-6px_rgba(46,230,166,0.7)] sm:text-[12px]"
                      }
                    >
                      <ServiceIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{service.label}</span>
                      {service.soon && (
                        <span className="shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-1.5 py-px text-[8px] font-extrabold uppercase tracking-wider text-white/40">
                          soon
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Static trust markers — deliberately NOT button-styled so nobody
              expects to click them. Three in one row, with separators. */}
          <ul className="mt-5 grid grid-cols-1 gap-x-3 gap-y-1 border-y border-white/10 py-2.5 sm:grid-cols-3">
            {SITE.trustPoints.map((point, i) => {
              const Icon = TRUST_ICONS[i] ?? BadgeCheck;
              return (
                <li
                  key={point}
                  className="flex select-none items-center justify-center gap-1.5 px-1 text-center text-[12px] font-bold leading-snug text-white/70 sm:justify-center sm:text-[11px]"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-xmas-green" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-center">
            <a href="#calculator" className="btn-primary sm:max-w-xs">
              <Trophy className="h-4 w-4" aria-hidden="true" />
              Compute My Order
            </a>
            <a
              href={SITE.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary sm:max-w-xs"
            >
              <Swords className="h-4 w-4" aria-hidden="true" />
              {SITE.tiktokHandle}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

