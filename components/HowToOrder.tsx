import { CalendarCheck, ClipboardCopy, MessageCircle, Send } from "lucide-react";
import { SITE } from "@/lib/site";
import Reveal from "./Reveal";

const STEPS = [
  {
    title: "Checkout",
    blurb: "Review your order and pay",
    body: "Double-check that your current rank, desired rank and total amount are correct. The calculator already lists the stars you gain in every rank, so read the Price Breakdown once more. Then complete the payment on the checkout page and keep your order or reference details for the next step.",
    art: "checkout" as const,
    alt: "Checkout screen showing the order total",
    icon: CalendarCheck,
  },
  {
    title: "Copy the Order ID or Screenshot",
    blurb: "Save your proof of payment",
    body: "After a successful payment, look for the Order ID on the confirmation screen and copy it — it looks like DB-A7K2Q9. You can also take a screenshot of the confirmation. The example shown is for illustration; please send the ID from your own order.",
    art: "copy" as const,
    alt: "Confirmation screen with an Order ID",
    icon: ClipboardCopy,
  },
  {
    title: "Send your Order ID on TikTok",
    blurb: "Message @dakilangbangus",
    body: "Open the TikTok app, message @dakilangbangus, and send your Order ID or screenshot. Our pilot will confirm your payment and start climbing right away — you will get updates in the same chat.",
    art: "send" as const,
    alt: "Sending the Order ID on TikTok",
    icon: MessageCircle,
  },
];

export default function HowToOrder() {
  return (
    <section id="how-to-order" className="relative px-3 py-8 sm:px-5">
      <div className="mx-auto max-w-4xl">
        <Reveal className="mb-4 text-center">
          <span className="pill">
            <Send className="h-3.5 w-3.5 text-xmas-blue-light" aria-hidden="true" />
            3 Easy Steps
          </span>
          <h2 className="heading-claus mt-2 text-2xl sm:text-4xl">How to Order?</h2>
          <p className="mx-auto mt-1 max-w-lg text-sm font-bold text-white/55">
            From checkout to a confirmed pilot in three quick steps.
          </p>
        </Reveal>

        <div className="grid gap-3 sm:grid-cols-3">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <Reveal
                key={step.title}
                className="card-xmas flex flex-col p-3 pt-7"
                delay={(i + 1) as 1 | 2 | 3}
              >
                <div className="relative mb-3 overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-2">
                  <Art kind={step.art} alt={step.alt} />
                </div>

                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-xmas-red/40 bg-xmas-red/20 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-xmas-red">
                  <Icon className="h-3 w-3" aria-hidden="true" />
                  Step {i + 1}
                </span>
                <h3 className="mt-1.5 font-display text-lg font-extrabold leading-tight text-white">
                  {step.title}
                </h3>
                <p className="text-xs font-extrabold uppercase tracking-wide text-xmas-green">
                  {step.blurb}
                </p>
                <p className="mt-1.5 text-[13px] font-semibold leading-snug text-white/65">
                  {step.body}
                </p>

                {i === 2 && (
                  <a
                    href={SITE.tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary mt-3 text-sm"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Message {SITE.tiktokHandle}
                  </a>
                )}
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** Glassy SVG illustrations, animated with CSS keyframes. */
function Art({ kind, alt }: { kind: "checkout" | "copy" | "send"; alt: string }) {
  const line = "rgba(255,255,255,0.75)";
  const soft = "rgba(255,255,255,0.35)";
  const green = "#2EE6A6";
  const blue = "#5B8CFF";
  const red = "#FF4D6D";

  return (
    <div role="img" aria-label={alt} className="mx-auto block w-full">
      <svg viewBox="0 0 200 130" className="h-auto w-full">
        <defs>
          <linearGradient id={`pane-${kind}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.04)" />
          </linearGradient>
        </defs>

        {kind === "checkout" && (
          <g>
            <rect x="12" y="8" width="176" height="114" rx="14" fill={`url(#pane-${kind})`} stroke={soft} strokeWidth="1.5" />
            <rect x="12" y="8" width="176" height="24" rx="14" fill="rgba(46,230,166,0.16)" />
            <circle cx="26" cy="20" r="3.5" fill={green} />
            <circle cx="37" cy="20" r="3.5" fill="rgba(255,255,255,0.5)" />
            <text x="52" y="24" fontSize="10" fontWeight="800" fill={line} fontFamily="Trebuchet MS">CHECKOUT</text>

            <rect x="24" y="42" width="60" height="7" rx="3.5" fill={soft} />
            <rect x="24" y="55" width="100" height="5" rx="2.5" fill="rgba(255,255,255,0.2)" />
            <rect x="24" y="65" width="80" height="5" rx="2.5" fill="rgba(255,255,255,0.2)" />

            <rect x="120" y="42" width="56" height="34" rx="8" fill="rgba(255,77,109,0.28)" stroke={red} strokeWidth="1.5" />
            <text x="148" y="57" fontSize="8" fontWeight="800" fill={line} textAnchor="middle" fontFamily="Trebuchet MS">TOTAL</text>
            <text x="148" y="68" fontSize="11" fontWeight="800" fill="#fff" textAnchor="middle" fontFamily="Trebuchet MS">₱250</text>

            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0; 0 -2.5; 0 0" dur="2.4s" repeatCount="indefinite" />
              <rect x="24" y="84" width="152" height="24" rx="9" fill="rgba(91,140,255,0.18)" stroke={blue} strokeDasharray="5 4" strokeWidth="1.5" />
              <text x="100" y="100" fontSize="10" fontWeight="800" fill={blue} textAnchor="middle" fontFamily="Trebuchet MS">Review &amp; Pay</text>
            </g>

            <g>
              <animateTransform attributeName="transform" type="rotate" values="-8 168 96; 8 168 96; -8 168 96" dur="2.8s" repeatCount="indefinite" />
              <rect x="156" y="82" width="22" height="30" rx="6" fill="rgba(46,230,166,0.3)" stroke={green} strokeWidth="1.5" />
              <rect x="160" y="89" width="14" height="17" rx="3" fill="rgba(46,230,166,0.5)" />
            </g>
          </g>
        )}

        {kind === "copy" && (
          <g>
            <rect x="34" y="14" width="132" height="102" rx="14" fill={`url(#pane-${kind})`} stroke={soft} strokeWidth="1.5" />
            <circle cx="100" cy="38" r="14" fill="rgba(46,230,166,0.28)" stroke={green} strokeWidth="1.5" />
            <path d="M93 38 l5 5 l9 -10" stroke={green} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />

            <text x="100" y="62" fontSize="9" fontWeight="800" fill={line} textAnchor="middle" fontFamily="Trebuchet MS">PAYMENT SUCCESSFUL</text>
            <rect x="52" y="71" width="96" height="22" rx="7" fill="rgba(255,209,102,0.14)" stroke="#FFD166" strokeDasharray="4 3" strokeWidth="1.5" />
            <text x="100" y="86" fontSize="10" fontWeight="800" fill="#FFD166" textAnchor="middle" fontFamily="Consolas, monospace" letterSpacing="1">DB-A7K2Q9</text>

            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0; 3 -3; 0 0" dur="2.4s" repeatCount="indefinite" />
              <rect x="120" y="92" width="34" height="26" rx="6" fill="rgba(91,140,255,0.28)" stroke={blue} strokeWidth="1.5" />
              <rect x="126" y="98" width="22" height="3" rx="1.5" fill="rgba(255,255,255,0.8)" />
              <rect x="126" y="104" width="16" height="3" rx="1.5" fill="rgba(255,255,255,0.5)" />
            </g>
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0; -2 2; 0 0" dur="3s" repeatCount="indefinite" />
              <rect x="46" y="92" width="26" height="26" rx="6" fill="rgba(255,77,109,0.28)" stroke={red} strokeWidth="1.5" />
              <rect x="51" y="98" width="16" height="3" rx="1.5" fill="rgba(255,255,255,0.8)" />
              <rect x="51" y="104" width="12" height="3" rx="1.5" fill="rgba(255,255,255,0.5)" />
            </g>
          </g>
        )}

        {kind === "send" && (
          <g>
            <rect x="18" y="16" width="112" height="98" rx="14" fill={`url(#pane-${kind})`} stroke={soft} strokeWidth="1.5" />
            <circle cx="30" cy="26" r="6" fill="rgba(255,77,109,0.4)" stroke={red} strokeWidth="1.5" />
            <text x="42" y="30" fontSize="9" fontWeight="800" fill={line} fontFamily="Trebuchet MS">@dakilangbangus</text>

            <rect x="26" y="44" width="70" height="16" rx="8" fill="rgba(255,255,255,0.14)" stroke={soft} strokeWidth="1" />
            <text x="32" y="55" fontSize="7" fontWeight="800" fill={line} fontFamily="Trebuchet MS">Order ID: DB-A7K2Q9</text>

            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0; 0 -3; 0 0" dur="2.6s" repeatCount="indefinite" />
              <rect x="70" y="66" width="56" height="16" rx="8" fill="rgba(91,140,255,0.35)" stroke={blue} strokeWidth="1.2" />
              <text x="98" y="77" fontSize="7" fontWeight="800" fill="#fff" textAnchor="middle" fontFamily="Trebuchet MS">Confirmed!</text>
            </g>

            <rect x="26" y="90" width="94" height="14" rx="7" fill="rgba(46,230,166,0.16)" />
            <text x="73" y="100" fontSize="7" fontWeight="800" fill={green} textAnchor="middle" fontFamily="Trebuchet MS">Pilot is climbing…</text>

            <g>
              <animateTransform attributeName="transform" type="rotate" values="-12 156 70; 12 156 70; -12 156 70" dur="3s" repeatCount="indefinite" />
              <path d="M148 52 L172 44 L164 68 L158 60 Z" fill="rgba(255,77,109,0.5)" stroke={red} strokeWidth="1.5" strokeLinejoin="round" />
            </g>
            <g opacity="0.85">
              <animateTransform attributeName="transform" type="translate" values="0 0; 6 -8; 0 0" dur="3.4s" repeatCount="indefinite" />
              <circle cx="146" cy="96" r="4" fill="#FFD166" />
              <circle cx="160" cy="104" r="3" fill={green} />
              <circle cx="176" cy="92" r="2.5" fill={blue} />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
