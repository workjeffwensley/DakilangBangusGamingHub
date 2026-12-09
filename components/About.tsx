import {
  BadgeCheck,
  CalendarClock,
  Factory,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SITE } from "@/lib/site";
import Reveal from "./Reveal";

const STAT_ICONS = [Factory, BadgeCheck, Sparkles] as const;

export default function About() {
  return (
    <section id="about" className="relative px-3 py-8 sm:px-5">
      <div className="mx-auto max-w-4xl">
        <Reveal className="mb-4 text-center">
          <span className="pill">
            <CalendarClock className="h-3.5 w-3.5 text-xmas-green-light" aria-hidden="true" />
            Since 2021
          </span>
          <h2 className="heading-claus mt-2 text-2xl sm:text-4xl">
            Dakilang Bangus MLBB Pilot Service
          </h2>
          <p className="mx-auto mt-1 max-w-xl text-sm font-bold text-xmas-cream/80">
            Made by {SITE.registeredBusinessName} · DTI Approved
          </p>
        </Reveal>

        <Reveal className="card-xmas p-4 pt-7 sm:p-6 sm:pt-8" delay={1}>
          <h3 className="font-display text-lg font-extrabold text-white sm:text-xl">
            About this Service
          </h3>
          <p className="mt-2 text-sm font-semibold leading-relaxed text-white/65 sm:text-[15px]">
            I have been running this MLBB pilot service since{" "}
            <strong className="text-xmas-red">2021</strong>. In those years the
            hub grew from one pilot grinding ranked matches to a team handling{" "}
            <strong className="text-white">
              Pilot Service, Tournament Rental, Lobby and Top-up Diamond
            </strong>{" "}
            for thousands of games. Every order is handled with the same
            promise: quality piloting, honest pricing and a secured account.
          </p>
          <p className="mt-2 text-sm font-semibold leading-relaxed text-white/65 sm:text-[15px]">
            You can rest easy — this is a registered business, not a random
            online seller. Transactions are fast, updates are sent on TikTok, and
            your rank is pushed by players who actually know the meta. That is
            why clients keep coming back every season and why{" "}
            <strong className="text-xmas-green">100% Legit</strong> is not just a
            tagline here.
          </p>

          {/* Stats */}
          <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
            {SITE.stats.map((stat, i) => {
              const Icon = STAT_ICONS[i] ?? Sparkles;
              return (
                <div key={stat.label} className="glass px-2 py-3 text-center">
                  <span className="mx-auto mb-1 grid h-8 w-8 place-items-center rounded-lg border border-xmas-green/30 bg-xmas-green/10 text-xmas-green-light">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-[10px] font-extrabold uppercase leading-tight tracking-wide text-white/45 sm:text-[11px]">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>

          {/* DTI registration */}
          <div className="relative mt-4 overflow-hidden rounded-2xl border border-xmas-gold/35 bg-gradient-to-br from-xmas-gold/12 via-white/[0.06] to-xmas-green/10 p-4">
            <div className="pointer-events-none absolute inset-2 rounded-xl border border-xmas-gold/20" />

            <div className="relative">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-xmas-green/40 bg-xmas-green/20 text-xmas-green-light">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-xmas-gold/80">
                    DTI Business Name Registered
                  </p>
                  <p className="font-display text-base font-extrabold leading-tight text-white sm:text-lg">
                    Department of Trade and Industry
                  </p>
                </div>
              </div>

              <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                <div className="glass px-3 py-2">
                  <dt className="text-[10px] font-extrabold uppercase tracking-wider text-white/40">
                    Registered Business Name
                  </dt>
                  <dd className="flex items-center gap-1.5 font-display text-sm font-extrabold text-xmas-red">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {SITE.registeredBusinessName}
                  </dd>
                </div>
                <div className="glass px-3 py-2">
                  <dt className="text-[10px] font-extrabold uppercase tracking-wider text-white/40">
                    Validity Period
                  </dt>
                  <dd className="flex items-center gap-1.5 font-display text-sm font-extrabold text-xmas-blue-light">
                    <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                    {SITE.validity}
                  </dd>
                </div>
                <div className="glass px-3 py-2 sm:col-span-2">
                  <dt className="text-[10px] font-extrabold uppercase tracking-wider text-white/40">
                    Territorial Scope
                  </dt>
                  <dd className="mt-0.5 flex items-start gap-1.5 text-sm font-bold text-white/85">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-xmas-green" aria-hidden="true" />
                    {SITE.territorialScope}
                  </dd>
                </div>
              </dl>

              <p className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-center text-[11px] font-extrabold uppercase tracking-wider text-white/70">
                <ShieldCheck className="h-3.5 w-3.5 text-xmas-green" aria-hidden="true" />
                Registered with the Department of Trade and Industry
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
