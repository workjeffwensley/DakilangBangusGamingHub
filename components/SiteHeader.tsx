"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Menu, Sparkles, X } from "lucide-react";
import { SITE } from "@/lib/site";

const NAV = [
  { href: "#prices", label: "Prices" },
  { href: "#calculator", label: "Calculator" },
  { href: "#how-to-order", label: "How to Order" },
  { href: "#clients", label: "Clients" },
  { href: "#about", label: "About" },
];

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-white/10 bg-[#050b1f]/70 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.9)] backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 py-2 sm:px-5">
        <a href="#top" className="flex min-w-0 items-center gap-2">
          <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-white/30 bg-white/10 sm:h-10 sm:w-10">
            <Image
              src={SITE.avatar}
              alt="Dakilang Bangus avatar"
              fill
              sizes="40px"
              className="object-cover"
              priority
            />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-display text-sm font-extrabold leading-tight text-white sm:text-base">
              Dakilang Bangus
            </span>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-xmas-green/90 sm:text-[11px]">
              Gaming Hub
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-2 text-sm font-extrabold text-white/65 transition hover:bg-white/10 hover:text-white"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#calculator"
            className="ml-2 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-gradient-to-r from-xmas-red/90 to-xmas-red-dark/90 px-4 py-2 text-sm font-extrabold text-white shadow-[0_10px_24px_-14px_rgba(255,77,109,0.9)] transition hover:-translate-y-0.5"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Order Now
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Toggle menu"
          className="grid h-10 w-10 place-items-center rounded-xl border border-white/20 bg-white/5 text-white md:hidden"
        >
          {open ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {open && (
        <nav className="mx-auto grid max-w-6xl gap-1 border-t border-white/10 px-3 pb-3 pt-1 md:hidden">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-extrabold text-white/75 hover:bg-white/10"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#calculator"
            onClick={() => setOpen(false)}
            className="mt-1 rounded-lg bg-gradient-to-r from-xmas-red/90 to-xmas-red-dark/90 px-3 py-2 text-center text-sm font-extrabold text-white"
          >
            Order Now
          </a>
        </nav>
      )}
    </header>
  );
}
