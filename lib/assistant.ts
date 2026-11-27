/**
 * "Bangus Bot" — the site's AI support assistant.
 *
 * Grounded entirely in this project's own data (lib/pricing.ts, lib/site.ts,
 * lib/knowledge.ts) and it runs the REAL pricing engine for "how much"
 * questions, so the answer always matches the calculator.
 *
 * Works out of the box with no API key. If OPENAI_API_KEY is present, the same
 * knowledge base is sent as context and the model's answer is used instead.
 */

import { FAQ, SITE } from "./site";
import { fullKnowledge } from "./knowledge";
import {
  calculateQuote,
  formatPeso,
  isMythicFamily,
  RANK_BY_KEY,
  RANK_ORDER,
  resolveRank,
  type RankKey,
} from "./pricing";

export type ChatMessage = { role: "user" | "assistant"; content: string };

const norm = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();
const has = (text: string, ...words: string[]) => words.some((w) => text.includes(w));

export function buildSystemPrompt(): string {
  return [
    `You are "Bangus Bot", the friendly support assistant for ${SITE.fullName}.`,
    "Answer in friendly, simple English (a light Taglish touch is fine). Keep replies under 150 words.",
    "Use the exact peso amounts below. Never invent promos, discounts or prices.",
    "",
    "=== WEBSITE KNOWLEDGE ===",
    fullKnowledge(),
  ].join("\n");
}

const RANK_WORDS: [RegExp, RankKey][] = [
  [/mythical immortal|immortal/, "immortal"],
  [/mythical glory|mythical glo|^mg\b|\bglory\b/, "glory"],
  [/mythical honor|mythic honor|\bhonor\b/, "honor"],
  [/\bmythic\b/, "mythic"],
  [/\blegend\b|\blegendary\b/, "legend"],
  [/\bepic\b/, "epic"],
];

function starsFor(text: string): number | null {
  const explicit = /(\d{1,4})\s*(?:stars?|★|s\b)/.exec(text);
  if (explicit) return Number(explicit[1]);
  const bare = /(\d{1,4})/.exec(text);
  return bare ? Number(bare[1]) : null;
}

/** Pull "epic 10" / "mythic 30 stars" style positions out of a question. */
function parsePositions(q: string): { rank: RankKey; stars: number }[] {
  const found: { rank: RankKey; stars: number; at: number }[] = [];
  for (const [re, rank] of RANK_WORDS) {
    const global = new RegExp(re.source, "g");
    let match: RegExpExecArray | null;
    while ((match = global.exec(q))) {
      const after = q.slice(match.index + match[0].length, match.index + match[0].length + 18);
      const before = q.slice(Math.max(0, match.index - 18), match.index);
      const stars = starsFor(after) ?? starsFor(before);
      if (stars !== null) found.push({ rank, stars, at: match.index });
    }
  }
  const deduped = found
    .sort((a, b) => a.at - b.at)
    .filter((item, i, arr) => i === 0 || item.at !== arr[i - 1].at);
  return deduped.map(({ rank, stars }) => ({ rank, stars }));
}

function priceAnswer(question: string): string | null {
  const positions = parsePositions(question);
  if (positions.length < 2) return null;

  const [start, end] = positions;
  const hero = has(question, "hero spam", "heroslam", "hero-spam");
  const quote = calculateQuote({
    currentRank: start.rank,
    currentStars: start.stars,
    desiredRank: end.rank,
    targetStars: end.stars,
    heroSpam: hero,
    heroName: hero ? "your chosen hero" : "",
  });

  const fromLabel = `${RANK_BY_KEY[resolveRank(start.rank, start.stars)].name} ${start.stars}★`;
  const toLabel = `${RANK_BY_KEY[resolveRank(end.rank, end.stars)].name} ${end.stars}★`;

  if (!quote.ok) {
    const hints =
      RANK_ORDER.indexOf(end.rank) < RANK_ORDER.indexOf(start.rank)
        ? "Your desired rank must be equal or higher than your current rank."
        : "Your desired stars must be higher than your current stars.";
    return `I couldn't price **${fromLabel} → ${toLabel}** because it isn't a valid order. ${hints} Please use the calculator for the live total.`;
  }

  const lines = quote.lines.map(
    (line) => `• ${line.name}: ${line.stars} × ${formatPeso(line.pricePerStar)} = **${formatPeso(line.total)}**`,
  );

  return [
    `Here's the computation for **${fromLabel} → ${toLabel}**:`,
    "",
    ...lines,
    "",
    `**Stars to gain:** ${quote.starsToGain}`,
    `**Subtotal:** ${formatPeso(quote.subtotal)}`,
    ...(hero ? [`**Hero Spam:** +${formatPeso(quote.heroSpam.total)}`] : []),
    `**Estimated Total:** ${formatPeso(quote.estimatedTotal)}`,
    "",
    "_Scroll to the **Price Per Star** section for the live calculator and to pay with GCash or QR Ph._",
  ].join("\n");
}

export function localAnswer(raw: string): string {
  const q = norm(raw);
  const wantsPrice = /(how much|magkano|price|presyo|cost|total|compute|calculate|ilan)/.test(q);

  if (wantsPrice || parsePositions(q).length >= 2) {
    const priced = priceAnswer(q);
    if (priced) return priced;
  }

  if (has(q, "hero spam", "heroslam", "hero-spam", "spam hero")) {
    return [
      "**Hero Spam** is optional: **₱10.00 per star**.",
      "",
      "In *Total Price* → tick **ADD HERO SPAM** → type the hero (required, e.g. Gusion). It then shows in the breakdown as `Gusion Spam × ₱10.00` and is added to the subtotal.",
    ].join("\n");
  }

  if (has(q, "qr ph", "qrph", "qr code", "qr")) {
    return [
      "Tap **Pay with QR Code** under the GCash button. It shows your total plus a **QR Ph** code — scan it with any QR Ph bank or e-wallet app.",
      "",
      "QR Ph codes stay valid for about 30 minutes.",
    ].join("\n");
  }

  if (has(q, "gcash", "payment", "pay ", "bayad", "checkout", "credit")) {
    return [
      "Use the highlighted **Pay with GCash** button — it opens a secure PayMongo checkout where you finish with GCash.",
      "",
      "No GCash? **Pay with QR Code** gives you a QR Ph code with your exact total.",
    ].join("\n");
  }

  if (has(q, "order id", "orderid", "reference", "receipt", "confirmation", "screenshot")) {
    return [
      "After paying you receive an **Order ID** like `DB-XXXXXX`.",
      "",
      `Copy it (or screenshot the confirmation) and send it to **${SITE.tiktokHandle}** on TikTok so we can verify and start your pilot.`,
    ].join("\n");
  }

  if (has(q, "discount", "promo", "voucher")) {
    return "Discounts are marked **Soon** in the price breakdown — no promo is active yet. Today's total is **subtotal + hero spam** only.";
  }

  if (has(q, "hide", "show identity", "anonymous", "public", "privacy", "identity")) {
    return [
      "**Hide Identity** — your order is never shown publicly.",
      "**Show Identity** — add a TikTok username + profile photo and it can appear in *Recent Clients*, **only after your payment is confirmed**.",
    ].join("\n");
  }

  if (has(q, "how long", "gaano katagal", "duration", "days", "hours", "eta", "when")) {
    return [
      "A few stars: usually **same day**.",
      "Big pushes (Mythical Glory / Immortal): typically **1–3 days**, depending on rank and hero pool. Your pilot updates you on TikTok.",
    ].join("\n");
  }

  if (has(q, "safe", "secure", "legit", "scam", "hack", "ban", "banned", "password")) {
    return [
      "**100% Legit and DTI Proof** — we are **Wensley Gaming Hub**, DTI-registered in Silay City, Negros Occidental (valid 19 Dec 2025 – 19 Dec 2030).",
      "",
      "**Secured Account** is our promise: 700+ accounts processed since 2021. Change your password right after your pilot.",
    ].join("\n");
  }

  if (has(q, "dti", "wensley", "business", "address", "location", "scope")) {
    return [
      `**Registered Business Name:** ${SITE.registeredBusinessName}`,
      `**Territorial Scope:** ${SITE.territorialScope}`,
      `**Validity:** ${SITE.validity}`,
      "",
      "Registered with the **Department of Trade and Industry (DTI)**.",
    ].join("\n");
  }

  if (has(q, "tiktok", "contact", "message", "dm", "chat", "reach")) {
    return `Our official TikTok is **${SITE.tiktokHandle}** — ${SITE.tiktokUrl}. Send your Order ID or screenshot there and our pilot confirms right away.`;
  }

  if (has(q, "rank", "tier", "mythic", "honor", "glory", "immortal", "star")) {
    const [first, second] = parsePositions(q);
    const example =
      first && isMythicFamily(first.rank)
        ? `\n\nFor example: choosing **Mythic** and typing **${first.stars}** stars displays **${RANK_BY_KEY[resolveRank(first.rank, first.stars)].name}**.`
        : second
          ? ""
          : "";
    return [
      "**Rank rules (lowest → highest):** Epic, Legend, Mythic, Mythical Honor, Mythical Glory, Mythical Immortal.",
      "",
      "• Epic: **0–25** stars · Legend: **0–25** stars",
      "• Mythic: **1–24** stars",
      "• Mythical Honor: **25–49** stars",
      "• Mythical Glory: **50–99** stars",
      "• Mythical Immortal: **100+** stars",
      "",
      "In Mythic and above, the star count decides the displayed tier." + example,
    ].join("\n");
  }

  if (has(q, "700", "clients", "completed", "stats", "satisfied", "returns", "experience")) {
    return "Since **2021** we've processed **700+ accounts** for **700+ satisfied clients**, with **5+ returns processed**. Piloting is our full-time trade, not a side hustle.";
  }

  if (has(q, "hello", "hi ", "hey", "kumusta", "help", "assist", "what can you")) {
    return [
      "Kumusta! 🐟 I'm **Bangus Bot**, your support fish.",
      "",
      "Ask me anything about:",
      "• 💰 Price per star & the total computation",
      "• 📈 Rank + star rules",
      "• 🧾 GCash / QR Ph payment",
      "• 🎫 Order ID & TikTok confirmation",
      "",
      "Try: *\"How much from Legend 10 to Mythic 20?\"*",
    ].join("\n");
  }

  const faqHit = FAQ.find((item) => {
    const words = norm(item.q).split(" ").filter((w) => w.length > 3);
    return words.some((w) => q.includes(w));
  });
  if (faqHit) return `**${faqHit.q}**\n\n${faqHit.a}`;

  return [
    "I can answer anything about **prices, rank rules, GCash/QR Ph payment, Order IDs and our DTI details**.",
    "",
    "Try: *\"Magkano Epic 0 to Mythic 10 with hero spam?\"*",
    "",
    `For anything else, message **${SITE.tiktokHandle}** on TikTok.`,
  ].join("\n");
}

export async function askOpenAI(messages: ChatMessage[]): Promise<string | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.3,
        max_tokens: 450,
        messages: [
          { role: "system", content: buildSystemPrompt() },
          ...messages.slice(-8),
        ],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    return data.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}
