"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Crown, ExternalLink, Trophy } from "lucide-react";
import { HERO_SLIDES, SITE } from "@/lib/site";
import Reveal from "../components/Reveal";

export default function Piloters() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setIndex((i) => (i + 1) % HERO_SLIDES.length),
      3200,
    );
    return () => clearInterval(id);
  }, []);

  return (
    <section id="piloters" className="relative px-3 py-8 sm:px-5">
      <div className="mx-auto max-w-4xl">
        <Reveal className="mb-4 text-center">
          <span className="pill">
            <Trophy className="h-3.5 w-3.5 text-xmas-gold" aria-hidden="true" />
            Our Pilot
          </span>
          <h2 className="heading-claus mt-2 text-2xl sm:text-4xl">MLBB Piloters</h2>
        </Reveal>

        <Reveal className="card-xmas p-4 pt-7 sm:p-6 sm:pt-8" delay={1}>
          <div className="grid items-center gap-4 sm:grid-cols-[210px_1fr]">
            <div className="relative mx-auto h-40 w-40 shrink-0 sm:h-52 sm:w-52">
              <div className="absolute -inset-2 animate-pulseRing rounded-full border border-xmas-green/40" />
              <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-white/35 bg-white/10 shadow-glow">
                <Image
                  src="/images/BANGUSPROFILE.jpg"
                  alt="Dakilang Bangus TikTok profile"
                  fill
                  sizes="(max-width: 640px) 160px, 208px"
                  className="object-cover"
                />
              </div>
              <span className="absolute -bottom-1.5 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full border border-white/25 bg-xmas-red/85 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-lg backdrop-blur">
                <Crown className="h-3 w-3" aria-hidden="true" />
                Global Caliber
              </span>
            </div>

            <div className="min-w-0">
              <p className="font-display text-xl font-extrabold text-white sm:text-2xl">
                dakilang_bangus
              </p>
              <p className="text-sm font-extrabold text-xmas-blue-light">
                {SITE.tiktokHandle}
              </p>

              <div className="relative mt-3 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/20 bg-black/40 shadow-cartoon-sm">
                {HERO_SLIDES.map((slide, i) => (
                  <Image
                    key={slide.src}
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    sizes="(max-width: 640px) 90vw, 480px"
                    priority={i === 0}
                    className={`object-cover transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"
                      }`}
                  />
                ))}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-3 pb-2 pt-7">
                  <p className="text-[11px] font-extrabold text-white sm:text-xs">
                    {HERO_SLIDES[index].alt}
                  </p>
                </div>

                <div className="absolute right-2 top-2 flex gap-1">
                  {HERO_SLIDES.map((slide, i) => (
                    <button
                      key={slide.src}
                      type="button"
                      aria-label={`Show ${slide.alt}`}
                      onClick={() => setIndex(i)}
                      className={`h-2.5 w-2.5 rounded-full border transition ${i === index
                          ? "border-white bg-xmas-green"
                          : "border-white/60 bg-white/30"
                        }`}
                    />
                  ))}
                </div>
              </div>

              <a
                href={SITE.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary mt-3 text-sm"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Visit TikTok Profile
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
