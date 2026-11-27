"use client";

import Image from "next/image";
import { useState } from "react";
import { BadgeCheck, ChevronDown, ChevronUp, Quote, Star, Users } from "lucide-react";
import { RANK_BY_KEY, type RankKey } from "@/lib/pricing";
import Reveal from "./Reveal";

type Client = {
  username: string;
  avatar: string;
  currentRank: RankKey;
  currentStars: number;
  desiredRank: RankKey;
  desiredStars: number;
  completed: string;
  note: string;
};

const CLIENTS: Client[] = [
  { username: "kai_mobile", avatar: "/images/BANGUSPROFILE.jpg", currentRank: "legend", currentStars: 12, desiredRank: "mythic", desiredStars: 8, completed: "Dec 22, 2025", note: "Fast pilot, updated me every game." },
  { username: "gusion.main", avatar: "/images/BANGUSKADITAGLOBAL.jpg", currentRank: "epic", currentStars: 3, desiredRank: "legend", desiredStars: 15, completed: "Dec 21, 2025", note: "Hero spam on Gusion — clean win rate." },
  { username: "lunoxity", avatar: "/images/BANGUSCECILIONGLOBAL.jpg", currentRank: "mythic", currentStars: 4, desiredRank: "honor", desiredStars: 30, completed: "Dec 21, 2025", note: "Super smooth, no stress." },
  { username: "bea_mlbb", avatar: "/images/BANGUSOVERALLWRHERO.jpg", currentRank: "honor", currentStars: 28, desiredRank: "glory", desiredStars: 55, completed: "Dec 20, 2025", note: "Worth every peso. Legit!" },
  { username: "tzy_23", avatar: "/images/BANGUSPROFILE.jpg", currentRank: "epic", currentStars: 0, desiredRank: "epic", desiredStars: 25, completed: "Dec 20, 2025", note: "First time client, will return." },
  { username: "phantom.jg", avatar: "/images/BANGUSKADITAGLOBAL.jpg", currentRank: "legend", currentStars: 22, desiredRank: "mythic", desiredStars: 20, completed: "Dec 19, 2025", note: "Very professional updates." },
  { username: "cecilion_king", avatar: "/images/BANGUSCECILIONGLOBAL.jpg", currentRank: "glory", currentStars: 60, desiredRank: "immortal", desiredStars: 102, completed: "Dec 19, 2025", note: "Hit Immortal before the season ended." },
  { username: "notyourgirl", avatar: "/images/BANGUSOVERALLWRHERO.jpg", currentRank: "mythic", currentStars: 1, desiredRank: "mythic", desiredStars: 24, completed: "Dec 18, 2025", note: "Fast transaction as promised." },
  { username: "juan.pilot", avatar: "/images/BANGUSPROFILE.jpg", currentRank: "legend", currentStars: 5, desiredRank: "honor", desiredStars: 27, completed: "Dec 18, 2025", note: "Sulit! Thank you boss." },
  { username: "miya_gold", avatar: "/images/BANGUSKADITAGLOBAL.jpg", currentRank: "epic", currentStars: 14, desiredRank: "legend", desiredStars: 20, completed: "Dec 17, 2025", note: "Ordered twice in one week." },
  { username: "selena.gf", avatar: "/images/BANGUSCECILIONGLOBAL.jpg", currentRank: "honor", currentStars: 40, desiredRank: "glory", desiredStars: 62, completed: "Dec 17, 2025", note: "Clean and secured account." },
  { username: "daddy_ml", avatar: "/images/BANGUSOVERALLWRHERO.jpg", currentRank: "mythic", currentStars: 18, desiredRank: "honor", desiredStars: 33, completed: "Dec 16, 2025", note: "Trusted since 2023." },
  { username: "snowieee", avatar: "/images/BANGUSPROFILE.jpg", currentRank: "legend", currentStars: 0, desiredRank: "mythic", desiredStars: 12, completed: "Dec 16, 2025", note: "Christmas promo vibes 🎄" },
  { username: "hazard_ph", avatar: "/images/BANGUSKADITAGLOBAL.jpg", currentRank: "glory", currentStars: 52, desiredRank: "immortal", desiredStars: 110, completed: "Dec 15, 2025", note: "Immortal push done in 2 days." },
  { username: "kimmy.bomb", avatar: "/images/BANGUSCECILIONGLOBAL.jpg", currentRank: "epic", currentStars: 8, desiredRank: "epic", desiredStars: 25, completed: "Dec 15, 2025", note: "Very accommodating pilot." },
  { username: "gloo.wall", avatar: "/images/BANGUSOVERALLWRHERO.jpg", currentRank: "mythic", currentStars: 23, desiredRank: "honor", desiredStars: 45, completed: "Dec 14, 2025", note: "Secured account promise is real." },
  { username: "aldous_one", avatar: "/images/BANGUSPROFILE.jpg", currentRank: "legend", currentStars: 18, desiredRank: "mythic", desiredStars: 22, completed: "Dec 14, 2025", note: "Quick confirmation on TikTok." },
  { username: "floryn.heal", avatar: "/images/BANGUSKADITAGLOBAL.jpg", currentRank: "honor", currentStars: 25, desiredRank: "glory", desiredStars: 50, completed: "Dec 13, 2025", note: "Nice and easy transaction." },
  { username: "chou.flick", avatar: "/images/BANGUSCECILIONGLOBAL.jpg", currentRank: "mythic", currentStars: 10, desiredRank: "glory", desiredStars: 58, completed: "Dec 13, 2025", note: "Hero spam on Chou, perfect." },
  { username: "estes.main", avatar: "/images/BANGUSOVERALLWRHERO.jpg", currentRank: "epic", currentStars: 0, desiredRank: "legend", desiredStars: 25, completed: "Dec 12, 2025", note: "Smooth from Epic to Legend." },
];

const PER_PAGE = 5;

export default function RecentClients() {
  const [page, setPage] = useState(0);
  const pages = Math.ceil(CLIENTS.length / PER_PAGE);
  const visible = CLIENTS.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);

  return (
    <section id="clients" className="relative px-3 py-8 sm:px-5">
      <div className="mx-auto max-w-4xl">
        <Reveal className="mb-4 text-center">
          <span className="pill">
            <Users className="h-3.5 w-3.5 text-xmas-red" aria-hidden="true" />
            Recent Clients
          </span>
          <h2 className="heading-claus mt-2 text-2xl sm:text-4xl">Recent Clients</h2>
          <p className="mt-1 text-sm font-bold uppercase tracking-[0.16em] text-xmas-gold">
            Orders Completed
          </p>
          <p className="mx-auto mt-1 max-w-lg text-sm font-bold text-white/55">
            Clients who completed Pilot Service orders — shown only when they
            chose Show Identity after a confirmed payment.
          </p>
        </Reveal>

        <Reveal className="card-xmas p-3 pt-7 sm:p-5 sm:pt-8" delay={1}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="font-display text-sm font-extrabold text-white/70">
              Page {page + 1} of {pages}
            </p>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                aria-label="Previous clients"
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-white/5 text-white/70 transition hover:bg-white/10 disabled:opacity-30"
              >
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}
                disabled={page === pages - 1}
                aria-label="Next clients"
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-white/5 text-white/70 transition hover:bg-white/10 disabled:opacity-30"
              >
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <ul className="space-y-2">
            {visible.map((client) => {
              const from = RANK_BY_KEY[client.currentRank];
              const to = RANK_BY_KEY[client.desiredRank];
              return (
                <li
                  key={client.username}
                  className="tile flex items-center gap-3 p-2.5"
                >
                  <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-white/25 bg-white/10 sm:h-12 sm:w-12">
                    <Image
                      src={client.avatar}
                      alt={`${client.username} TikTok profile`}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-extrabold text-white">
                      @{client.username}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1 text-[11px] font-bold">
                      <span className="inline-flex items-center gap-1 rounded-full border border-xmas-red/30 bg-xmas-red/15 px-2 py-0.5 text-xmas-red">
                        <Star className="h-2.5 w-2.5" aria-hidden="true" />
                        {from.short} {client.currentStars}
                      </span>
                      <span className="text-white/25">→</span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-xmas-green/30 bg-xmas-green/15 px-2 py-0.5 text-xmas-green-light">
                        <Star className="h-2.5 w-2.5" aria-hidden="true" />
                        {to.short} {client.desiredStars}
                      </span>
                    </div>
                    <p className="mt-1 hidden truncate items-center gap-1 text-[11px] font-semibold italic text-white/40 sm:flex">
                      <Quote className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                      {client.note}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="inline-flex items-center gap-1 rounded-full border border-xmas-green/35 bg-xmas-green/20 px-2 py-0.5 text-[10px] font-extrabold uppercase text-xmas-green-light">
                      <BadgeCheck className="h-2.5 w-2.5" aria-hidden="true" />
                      Done
                    </span>
                    <span className="mt-1 block text-[10px] font-bold text-white/35">
                      {client.completed}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          <p className="mt-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-center text-[11px] font-bold text-white/40">
            Showing {CLIENTS.length} recent completed orders. Identities are only
            displayed after a confirmed payment.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
