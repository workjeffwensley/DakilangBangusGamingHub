"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Crown, ExternalLink, Trophy } from "lucide-react";
import { HERO_SLIDES, SITE } from "@/lib/site";
import Reveal from "./Reveal";
import TikTokAvatar, { TikTokHandleLabel } from "./TikTokAvatar";

const SLIDE_MS = 4200;

export default function Piloters() {
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const id = setInterval(
      () => setIndex((i) => (i + 1) % HERO_SLIDES.length),
      SLIDE_MS,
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
          <div className="grid items-start gap-5 sm:grid-cols-[190px_1fr]">
            {/* Real TikTok profile photo, resolved from the handle */}
            <div className="flex flex-col items-center">
              <div className="relative">
                <div className="absolute -inset-2 animate-pulseRing rounded-full border border-xmas-green/40" />
                <TikTokAvatar username={SITE.tiktokHandle} size={168} />
              </div>

              <span className="mt-4 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-xmas-gold/40 bg-xmas-gold/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-xmas-gold">
                <Crown className="h-3 w-3" aria-hidden="true" />
                Global Caliber
              </span>

              <TikTokHandleLabel
                displayName="dakilang_bangus"
                handle={SITE.tiktokHandle.replace(/^@/, "")}
                className="mt-3 text-center"
              />
            </div>

            <div className="min-w-0">
              {/* 4K-ready slideshow: native resolution, no downscaling */}
              <div className="relative aspect-[2436/1080] w-full overflow-hidden rounded-2xl border border-white/25 bg-black/50 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.95)]">
                {HERO_SLIDES.map((slide, i) => (
                  <Image
                    key={slide.src}
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    // Render at the source's native 2436px so the browser
                    // downscales once — Next.js resizing is what was blurring it.
                    sizes="2436px"
                    quality={100}
                    unoptimized
                    priority={i === 0}
                    onLoad={() => setLoaded((prev) => ({ ...prev, [i]: true }))}
                    className={`object-cover transition-opacity duration-700 ${
                      i === index ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 pb-2.5 pt-10">
                  <p className="text-[11px] font-extrabold text-white sm:text-sm">
                    {HERO_SLIDES[index].alt}
                  </p>
                  <p className="text-[10px] font-bold text-white/50">
                    {index + 1} / {HERO_SLIDES.length}
                  </p>
                </div>

                <div className="absolute right-2.5 top-2.5 flex gap-1.5">
                  {HERO_SLIDES.map((slide, i) => (
                    <button
                      key={slide.src}
                      type="button"
                      aria-label={`Show ${slide.alt}`}
                      onClick={() => setIndex(i)}
                      className={`h-2.5 w-2.5 rounded-full border transition ${
                        i === index
                          ? "w-6 border-white bg-xmas-green"
                          : "border-white/70 bg-white/30 hover:bg-white/60"
                      }`}
                    />
                  ))}
                </div>

                {/* Progress bar so the slideshow feels alive */}
                <div className="absolute inset-x-0 top-0 h-0.5 bg-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-xmas-green to-xmas-blue"
                    style={{
                      animation: `slide-progress ${SLIDE_MS}ms linear infinite`,
                      animationPlayState: "running",
                    }}
                  />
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
