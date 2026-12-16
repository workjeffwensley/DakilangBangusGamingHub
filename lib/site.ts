/**
 * Single source of truth for every business fact shown on the site.
 * The AI support chat, the pricing section and the checkout all read from here.
 */

/**
 * Payment feature flags. Both methods go through the same PayMongo Checkout
 * Session, so this is a kill switch: flip one to false to hide it instantly.
 * Shared with the API (app/api/checkout) so the UI and the server can't drift.
 */
export const PAYMENTS = {
  /** GCash direct QR flow (Pay Now) — shown first. */
  gcash: true,
  /** PayMongo QR Ph checkout — disabled for now. */
  qrph: false,
};

/**
 * The GCash account that receives QR payments. Shown under the QR code so
 * clients can confirm the code belongs to the real merchant.
 */
export const GCASH = {
  accountName: "JEFF WENSLEY P.",
  accountNumber: "+639949149636",
  qrImage: "/images/GCASHQRCODE-ONLY.png",
};

export const SITE = {
  brand: "Dakilang Bangus",
  fullName: "Dakilang Bangus Gaming Hub",
  tiktokHandle: "@dakilangbangus",
  tiktokUrl: "https://www.tiktok.com/@dakilangbangus",
  registeredBusinessName: "Wensley Gaming Hub",
  /**
   * Shown in the page title / social cards. Kept in sync with
   * registeredBusinessName, and only claimed once the DTI certificate is
   * issued — it is (December 19, 2025).
   */
  pageTitle: "Dakilang Bangus Gaming Hub by Wensley Gaming Hub — DTI Approved",
  territorialScope:
    "Barangay VI Poblacion, City of Silay, Negros Occidental — Region VI (Western Visayas)",
  validity: "December 19, 2025 – December 19, 2030",
  serviceSince: 2021,
  stats: [
    { value: "700+", label: "Accounts processed to date" },
    { value: "700+", label: "Clients Satisfied" },
    { value: "5+", label: "Returns processed" },
  ],
  trustPoints: [
    "100% Legit and DTI Proof",
    "Fast Transaction",
    "Secured Account",
  ],
  services: [
    { label: "Pilot Service", soon: false },
    { label: "Tournament Rental Lobby", soon: true },
    { label: "Top-up Diamond", soon: true },
  ],
  avatar: "/images/Dakilang Bangus Avatar.png",
};

export const HERO_SLIDES = [
  { src: "/images/BANGUSPROFILE.jpg", alt: "Dakilang Bangus profile" },
  { src: "/images/BANGUSKADITAGLOBAL.jpg", alt: "Dakilang Bangus — Kadita Global" },
  {
    src: "/images/BANGUSCECILIONGLOBAL.jpg",
    alt: "Dakilang Bangus — Cecilion Global",
  },
  {
    src: "/images/BANGUSOVERALLWRHERO.jpg",
    alt: "Dakilang Bangus — Overall Win Rate Hero",
  },
];

export const FAQ = [
  {
    q: "How do I order?",
    a: "1) Compute your price in the calculator. 2) Tap Pay with GCash (or Pay with QR Code for QR Ph) and finish the payment. 3) Copy your Order ID from the confirmation screen or screenshot it. 4) Message @dakilangbangus on TikTok and send your Order ID or screenshot.",
  },
  {
    q: "How long does a pilot take?",
    a: "Small orders (a few stars) are usually finished the same day. Larger pushes (Mythical Glory or Immortal) can take 1–3 days depending on the account and hero pool. Your pilot will update you on TikTok.",
  },
  {
    q: "Is my account safe?",
    a: "Yes. Secured Account is one of our promises. We are a DTI-registered business (Wensley Gaming Hub) and we have processed 700+ accounts since 2021. You can change your password right after the pilot.",
  },
  {
    q: "What is Hero Spam?",
    a: "Hero Spam is an optional add-on (+₱10.00 per star) where the pilot only plays the hero you choose, which protects your hero win rate and MMR. You must type the hero name — for example Gusion — before it is added to the total.",
  },
  {
    q: "Do you accept GCash and QR Ph?",
    a: "Yes. Pay with GCash opens a PayMongo checkout page, and Pay with QR Code shows a QR Ph code you can scan with any QR Ph-enabled banking or e-wallet app.",
  },
  {
    q: "Can I stay anonymous?",
    a: "Yes. Choose Hide Identity and your order will never be shown publicly. If you choose Show Identity, your TikTok username and profile photo can be displayed in Recent Clients only after your payment is confirmed.",
  },
  {
    q: "How is the price computed?",
    a: "Each star is priced by the rank it is earned in: Epic ₱10, Legend ₱15, Mythic ₱20, Mythical Honor ₱30, Mythical Glory ₱40, Mythical Immortal ₱50. If you cross several ranks, the breakdown lists each rank separately, lowest rank first.",
  },
  {
    q: "Why does my rank change when I type stars?",
    a: "In Mythic and above the star count decides your tier: 1–24 stars = Mythic, 25–49 = Mythical Honor, 50–99 = Mythical Glory, 100+ = Mythical Immortal.",
  },
];
