import Image from "next/image";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { SITE } from "@/lib/site";
import ChristmasLights from "./ChristmasLights";

export default function Footer() {
  return (
    <footer className="relative mt-6 border-t border-white/10 bg-black/25 px-3 pb-24 pt-2 backdrop-blur-md sm:px-5">
      <div className="-mx-3 sm:-mx-5">
        <ChristmasLights count={14} flip />
      </div>

      <div className="mx-auto max-w-4xl pt-4 text-center">
        <div className="mx-auto mb-2 h-14 w-14 overflow-hidden rounded-full border border-white/30">
          <Image
            src={SITE.avatar}
            alt="Dakilang Bangus"
            width={56}
            height={56}
            className="h-full w-full object-cover"
          />
        </div>
        <p className="font-display text-lg font-extrabold text-white">
          {SITE.fullName}
        </p>
        <p className="mt-0.5 text-xs font-bold text-white/45">
          {SITE.services.map((service) => service.label).join(" · ")}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <a
            href={SITE.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-extrabold text-white/80 transition hover:bg-white/10"
          >
            {SITE.tiktokHandle}
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </a>
          <a
            href="#calculator"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-gradient-to-r from-xmas-red/85 to-xmas-red-dark/85 px-3 py-1.5 text-xs font-extrabold text-white transition hover:brightness-110"
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Order Now
          </a>
        </div>

        <p className="mx-auto mt-4 max-w-lg text-[11px] font-semibold leading-snug text-white/30">
          {SITE.registeredBusinessName} · DTI Registered · {SITE.territorialScope}.
          Payments are processed securely by PayMongo (GCash and QR Ph).{" "}
          {SITE.brand} is not affiliated with Moonton or Mobile Legends: Bang
          Bang.
        </p>
        <p className="mt-2 text-[10px] font-bold text-white/20">
          © {new Date().getFullYear()} {SITE.fullName}.
        </p>
      </div>
    </footer>
  );
}
