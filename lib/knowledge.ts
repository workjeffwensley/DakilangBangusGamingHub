import { RANKS, PRICE_TABLE, HERO_SPAM_PER_STAR, formatPeso } from "./pricing";
import { SITE, FAQ } from "./site";

/** Structured, string-only knowledge used by the AI support chat. */

export function PRICING_GUIDE(): string {
  const lines = RANKS.map(
    (rank) =>
      `- ${rank.name}: ${rank.stars} — ${formatPeso(PRICE_TABLE[rank.key])} per star`,
  );
  return [
    "PRICE PER STAR:",
    ...lines,
    `HERO SPAM ADD-ON: ${formatPeso(HERO_SPAM_PER_STAR)} per star (optional, must type hero name).`,
    "",
    "HOW THE TOTAL IS COMPUTED:",
    "Price = sum over every rank crossed of (stars gained in that rank x that rank's per-star price).",
    "The breakdown always lists the LOWEST rank first (Epic → Legend → Mythic → Mythical Honor → Mythical Glory → Mythical Immortal) and stops at the desired rank.",
    "Example 1: Epic 0 → Epic 25 = 25 x ₱10.00 = ₱250.00.",
    "Example 2: Legend 20 → Mythic 10 = Legend 5 x ₱15.00 (₱75.00) + Mythic 10 x ₱20.00 (₱200.00) = ₱275.00.",
    "Example 3: Mythic 10 → Mythical Glory 60 = Mythic 15 x ₱20.00 (₱300.00) + Mythical Honor 25 x ₱30.00 (₱750.00) + Mythical Glory 10 x ₱40.00 (₱400.00) = ₱1,450.00.",
    "Stars to gain = total stars from current position to desired position (Mythic family stars are counted continuously: 24 → 25 is +1).",
    "Subtotal = sum of all rank lines. Estimated Total = Subtotal + Hero Spam (stars to gain x ₱10.00). Discount is labelled 'Soon'.",
  ].join("\n");
}

export function RANK_RULES(): string {
  return [
    "RANK ORDER (lowest to highest): Epic, Legend, Mythic, Mythical Honor, Mythical Glory, Mythical Immortal.",
    "Epic: 0-25 stars. Legend: 0-25 stars.",
    "Mythic and above — the star count decides the displayed rank:",
    "1-24 stars → Mythic; 25-49 → Mythical Honor; 50-99 → Mythical Glory; 100+ → Mythical Immortal.",
    "So selecting Mythic / Mythical Honor / Mythical Glory / Mythical Immortal and typing 30 stars displays Mythical Honor.",
  ].join("\n");
}

export function IDENTITY_GUIDE(): string {
  return [
    "LEGIT CLIENT / IDENTITY: two tabs.",
    "Hide Identity: the client's identity is never shown publicly.",
    "Show Identity: client gives a TikTok username and TikTok profile photo, which can be displayed in Recent Clients ONLY after the payment is confirmed.",
  ].join("\n");
}

export function ORDER_STEPS(): string {
  return [
    "HOW TO ORDER:",
    "Step 1 - Checkout: review current rank, desired rank, stars to gain and total amount; complete the payment and keep the order/reference details.",
    "Step 2 - Copy the Order ID or take a screenshot of the confirmation screen (format DB-XXXXXX).",
    `Step 3 - Send the Order ID or screenshot to ${SITE.tiktokHandle} on TikTok (${SITE.tiktokUrl}) for confirmation.`,
  ].join("\n");
}

export function HERO_SLAM_HELP(): string {
  return [
    "SUPPORT: use the fish AI chat button at the bottom-right for any question.",
    `Official TikTok: ${SITE.tiktokHandle}.`,
    "Payment methods: GCash (main button) and QR Ph (Pay with QR Code shows the total and a QR code).",
  ].join("\n");
}

export function aboutCopy(): string {
  return [
    "DAKILANG BANGUS MLBB PILOT SERVICE - ABOUT:",
    `Running since ${SITE.serviceSince}. 700+ accounts processed, 700+ satisfied clients, 5+ returns processed.`,
    `Registered Business Name: ${SITE.registeredBusinessName}.`,
    `Territorial Scope: ${SITE.territorialScope}.`,
    `Validity: ${SITE.validity}. Registered with the Department of Trade and Industry (DTI).`,
    "Services: Pilot Service, Tournament Rental, Lobby, Top-up Diamond.",
  ].join("\n");
}

export function fullKnowledge(): string {
  return [
    `BRAND: ${SITE.fullName} (${SITE.tiktokHandle})`,
    SITE.trustPoints.join(" · "),
    "",
    PRICING_GUIDE(),
    "",
    RANK_RULES(),
    "",
    IDENTITY_GUIDE(),
    "",
    ORDER_STEPS(),
    "",
    HERO_SLAM_HELP(),
    "",
    aboutCopy(),
    "",
    "FAQ:",
    ...FAQ.map((item) => `Q: ${item.q}\nA: ${item.a}`),
  ].join("\n");
}
