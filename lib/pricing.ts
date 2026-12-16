/**
 * Shared rank + pricing engine for Dakilang Bangus Gaming Hub.
 *
 * Imported by BOTH the client (calculator UI) and the server (pricing route +
 * AI support chat) so the math can never drift apart.
 *
 * Money is integer centavos (₱10.00 = 1000) to avoid float drift.
 *
 * ── The model ──────────────────────────────────────────────────────────────
 * One global star counter runs from the bottom of Epic upwards:
 *
 *   counter  0 .. 25   Epic              0 .. 25 stars
 *   counter 26 .. 50   Legend            1 .. 25 stars
 *   counter 51 .. 100  Mythic family     1 .. 50 stars
 *                        └ 1..24  Mythic · 25..49 Mythical Honor · 50 Mythical Glory
 *   counter 101 .. 149 Mythical Glory   51 .. 99 stars  (101 = MG 51)
 *   counter 150 ..     Mythical Immortal 100+ stars
 *
 * The Mythic family counter is ALWAYS offset by exactly 50, which is the
 * official rule behind the client's tiers:
 *   1–24 → Mythic · 25–49 → Mythical Honor · 50–99 → Glory · 100+ → Immortal
 *
 * Price = for each tier block, (stars climbed inside that block x per-star).
 * A star that pushes you into the next tier is charged at the new tier's rate.
 */

export type RankKey =
  | "epic"
  | "legend"
  | "mythic"
  | "honor"
  | "glory"
  | "immortal";

export type PriceTable = Record<RankKey, number>;

/** Price per star. */
export const PRICE_TABLE: PriceTable = {
  epic: 1000,
  legend: 1500,
  mythic: 2000,
  honor: 3000,
  glory: 4000,
  immortal: 5000,
};

/**
 * Early Season prices (centavos): Epic→Legend ₱30, Legend→Mythic ₱40,
 * Mythic→Glory ₱50, Glory→Immortal ₱60. Mythical Honor sits between Mythic
 * and Glory, so it shares the ₱50 band; every tier above Mythic is ₱60.
 */
export const EARLY_SEASON_PRICE_TABLE: PriceTable = {
  epic: 3000,
  legend: 4000,
  mythic: 5000,
  honor: 5000,
  glory: 6000,
  immortal: 6000,
};

export type SeasonKey = "early" | "regular";

export const SEASONS: { key: SeasonKey; name: string; table: PriceTable }[] = [
  { key: "early", name: "Early Season", table: EARLY_SEASON_PRICE_TABLE },
  { key: "regular", name: "Regular Season", table: PRICE_TABLE },
];

export const SEASON_BY_KEY: Record<SeasonKey, (typeof SEASONS)[number]> = {
  early: SEASONS[0],
  regular: SEASONS[1],
};

export function isSeasonKey(value: unknown): value is SeasonKey {
  return value === "early" || value === "regular";
}

export function priceTableFor(season: SeasonKey): PriceTable {
  return season === "early" ? EARLY_SEASON_PRICE_TABLE : PRICE_TABLE;
}

/**
 * Season window: Early Season is open for exactly 20 days, then the Regular
 * Season takes over and Early Season is disabled.
 *
 * EARLY_SEASON_START is an ISO timestamp (e.g. 2026-12-20T00:00:00+08:00).
 * When it is not set, Early Season is treated as closed and Regular Season
 * is the one shown.
 */
export const EARLY_SEASON_DAYS = 20;

const DAY_MS = 24 * 60 * 60 * 1000;

export function earlySeasonStart(): Date | null {
  const raw = (process.env.NEXT_PUBLIC_EARLY_SEASON_START ?? "").trim();
  if (!raw) return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function earlySeasonEnd(): Date | null {
  const start = earlySeasonStart();
  if (!start) return null;
  return new Date(start.getTime() + EARLY_SEASON_DAYS * DAY_MS);
}

/** The season that is open right now. */
export function activeSeason(now: Date = new Date()): SeasonKey {
  const start = earlySeasonStart();
  const end = earlySeasonEnd();
  if (!start || !end) return "regular";
  return now.getTime() >= start.getTime() && now.getTime() < end.getTime()
    ? "early"
    : "regular";
}

export function seasonIsOpen(season: SeasonKey, now: Date = new Date()): boolean {
  return activeSeason(now) === season;
}

/** Hero-spam add-on: ₱10.00 per star. */
export const HERO_SPAM_PER_STAR = 1000;

/** Counter value added to a Mythic-family star number. */
export const MYTHIC_COUNTER_OFFSET = 50;

export type RankInfo = {
  key: RankKey;
  name: string;
  short: string;
  image: string;
  stars: string;
  note: string;
  dropdownLabel: string;
};

export const RANKS: RankInfo[] = [
  {
    key: "epic",
    name: "Epic",
    short: "EP",
    image: "/images/Epic.png",
    stars: "0 – 25 stars",
    note: "Epic ranges from 0 to 25 stars.",
    dropdownLabel: "Epic",
  },
  {
    key: "legend",
    name: "Legend",
    short: "LG",
    image: "/images/Legend.png",
    stars: "0 – 25 stars",
    note: "Legend ranges from 0 to 25 stars.",
    dropdownLabel: "Legend",
  },
  {
    key: "mythic",
    name: "Mythic",
    short: "M",
    image: "/images/Mythic.png",
    stars: "1 – 24 stars",
    note: "Stars 1–24 display as Mythic.",
    dropdownLabel: "Mythic",
  },
  {
    key: "honor",
    name: "Mythical Honor",
    short: "MH",
    image: "/images/Mythical Honor.png",
    stars: "25 – 49 stars",
    note: "Stars 25–49 display as Mythical Honor.",
    dropdownLabel: "Mythical Honor (25s)",
  },
  {
    key: "glory",
    name: "Mythical Glory",
    short: "MG",
    image: "/images/Mythical Glory.png",
    stars: "50 – 99 stars",
    note: "Stars 50–99 display as Mythical Glory.",
    dropdownLabel: "Mythical Glory (50s)",
  },
  {
    key: "immortal",
    name: "Mythical Immortal",
    short: "MI",
    image: "/images/Mythical Immortal.png",
    stars: "100+ stars",
    note: "Stars 100 and above display as Mythical Immortal.",
    dropdownLabel: "Mythical Immortal (100s)",
  },
];

export const RANK_ORDER: RankKey[] = [
  "epic",
  "legend",
  "mythic",
  "honor",
  "glory",
  "immortal",
];

export const RANK_BY_KEY: Record<RankKey, RankInfo> = RANKS.reduce(
  (acc, rank) => {
    acc[rank.key] = rank;
    return acc;
  },
  {} as Record<RankKey, RankInfo>,
);

export function rankIndex(key: RankKey): number {
  return RANK_ORDER.indexOf(key);
}

export function isRankKey(value: unknown): value is RankKey {
  return typeof value === "string" && RANK_ORDER.includes(value as RankKey);
}

/** Mythic and above: the star counter decides which tier you're in. */
export function isMythicFamily(key: RankKey): boolean {
  return key !== "epic" && key !== "legend";
}

/** Price blocks on the global counter (inclusive from, inclusive to). */
const TIER_BLOCK: Record<RankKey, { from: number; to: number }> = {
  epic: { from: 0, to: 25 },
  legend: { from: 25, to: 50 },
  mythic: { from: 50, to: 75 },
  honor: { from: 75, to: 100 },
  glory: { from: 100, to: 150 },
  immortal: { from: 150, to: Number.MAX_SAFE_INTEGER },
};

/** Highest star a client can type for each dropdown selection. */
export const MAX_TIERS: Record<RankKey, number> = {
  epic: 25,
  legend: 25,
  mythic: 999, // Mythic-family dropdowns accept up to Immortal
  honor: 999,
  glory: 999,
  immortal: 999,
};

export function clampStars(raw: number | string): number {
  const n = typeof raw === "number" ? raw : parseInt(raw, 10);
  if (!Number.isFinite(n)) return 0;
  return Math.min(9999, Math.max(0, Math.floor(n)));
}

/**
 * 1–24 → Mythic, 25–49 → Mythical Honor, 50–99 → Mythical Glory,
 * 100+ → Mythical Immortal.
 */
export function mythicTierFromStars(stars: number): RankKey {
  const s = clampStars(stars);
  if (s >= 100) return "immortal";
  if (s >= 50) return "glory";
  if (s >= 25) return "honor";
  return "mythic";
}

/** What the rank label should actually say for a selection + star count. */
export function resolveRank(selected: RankKey, stars: number): RankKey {
  return isMythicFamily(selected) ? mythicTierFromStars(stars) : selected;
}

/** Typed star → global counter position. */
export function counterOf(rank: RankKey, stars: number): number {
  const s = clampStars(stars);
  if (rank === "epic") return Math.min(s, 25); // Epic 0..25 → 0..25
  if (rank === "legend") return 25 + Math.min(s, 25); // Legend 0..25 → 25..50
  return MYTHIC_COUNTER_OFFSET + s; // Mythic 1 → 51, Immortal 100 → 150
}

/** What the counter position displays as, in plain words. */
export function describeCounter(counter: number): RankKey {
  if (counter <= 25) return "epic";
  if (counter <= 50) return "legend";
  return mythicTierFromStars(counter - MYTHIC_COUNTER_OFFSET);
}

export function formatPeso(centavos: number): string {
  const sign = centavos < 0 ? "-" : "";
  const value = Math.abs(centavos) / 100;
  return `${sign}₱${value.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export type BreakdownLine = {
  rank: RankKey;
  name: string;
  stars: number;
  pricePerStar: number;
  total: number;
};

export type QuoteInput = {
  currentRank: RankKey;
  currentStars: number;
  desiredRank: RankKey;
  targetStars: number;
  heroSpam?: boolean;
  heroName?: string;
  /** Defaults to whichever season is open right now. */
  season?: SeasonKey;
};

export type Quote = {
  ok: boolean;
  error?: string;
  currentRank: RankKey;
  desiredRank: RankKey;
  season: SeasonKey;
  seasonName: string;
  currentLabel: string;
  desiredLabel: string;
  starsToGain: number;
  lines: BreakdownLine[];
  subtotal: number;
  heroSpam: { applied: boolean; heroName: string; total: number };
  estimatedTotal: number;
};

export function calculateQuote(input: QuoteInput): Quote {
  const currentRank = resolveRank(input.currentRank, input.currentStars);
  const desiredRank = resolveRank(input.desiredRank, input.targetStars);
  const from = counterOf(currentRank, clampStars(input.currentStars));
  const to = counterOf(desiredRank, clampStars(input.targetStars));
  const season: SeasonKey = input.season ?? activeSeason();
  const priceTable = priceTableFor(season);

  const heroName = (input.heroName ?? "").trim();
  const heroApplied = Boolean(input.heroSpam && heroName.length > 0);

  const quote: Quote = {
    ok: true,
    currentRank,
    desiredRank,
    season,
    seasonName: SEASON_BY_KEY[season].name,
    currentLabel: RANK_BY_KEY[currentRank].name,
    desiredLabel: RANK_BY_KEY[desiredRank].name,
    starsToGain: 0,
    lines: [],
    subtotal: 0,
    heroSpam: {
      applied: heroApplied,
      heroName: heroApplied ? heroName : "",
      total: 0,
    },
    estimatedTotal: 0,
  };

  const startIdx = rankIndex(currentRank);
  const endIdx = rankIndex(desiredRank);

  if (endIdx < startIdx) {
    return {
      ...quote,
      ok: false,
      error: "Desired rank can't be lower than your current rank.",
    };
  }

  if (from >= to) {
    return {
      ...quote,
      ok: false,
      error:
        "Your desired rank and stars must be higher than your current rank and stars.",
    };
  }

  const lines: BreakdownLine[] = [];

  for (let i = startIdx; i <= endIdx; i += 1) {
    const key = RANK_ORDER[i];
    const block = TIER_BLOCK[key];
    const segFrom = Math.max(from, block.from);
    const segTo = Math.min(to, block.to);
    const stars = Math.max(0, segTo - segFrom);
    if (stars === 0) continue;

    lines.push({
      rank: key,
      name: RANK_BY_KEY[key].name,
      stars,
      pricePerStar: priceTable[key],
      total: stars * priceTable[key],
    });
  }

  // The desired rank must always show up in the breakdown. When the target
  // lands exactly on a tier boundary (e.g. Immortal 100 = the first Immortal
  // star), shift one star from the previous tier into the desired tier.
  if (lines.length > 0 && !lines.some((line) => line.rank === desiredRank)) {
    const previous = lines[lines.length - 1];
    if (previous.stars > 1) {
      previous.stars -= 1;
      previous.total = previous.stars * previous.pricePerStar;
      lines.push({
        rank: desiredRank,
        name: RANK_BY_KEY[desiredRank].name,
        stars: 1,
        pricePerStar: priceTable[desiredRank],
        total: priceTable[desiredRank],
      });
    }
  }

  const starsToGain = to - from;
  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
  const heroTotal = heroApplied ? starsToGain * HERO_SPAM_PER_STAR : 0;

  return {
    ...quote,
    lines,
    starsToGain,
    subtotal,
    heroSpam: { ...quote.heroSpam, total: heroTotal },
    estimatedTotal: subtotal + heroTotal,
  };
}
