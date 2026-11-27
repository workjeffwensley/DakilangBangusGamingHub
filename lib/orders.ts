import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { RankKey } from "./pricing";
import { PRICE_TABLE, RANK_BY_KEY } from "./pricing";

export type PaymentMethod = "gcash" | "qrph";
export type IdentityMode = "hide" | "show";

export type Order = {
  id: string;
  reference: string;
  createdAt: string;
  status: "pending" | "paid" | "cancelled";
  paidAt?: string;

  currentRank: RankKey;
  currentStars: number;
  desiredRank: RankKey;
  targetStars: number;
  starsToGain: number;

  heroSpam: boolean;
  heroName: string;

  subtotal: number;
  heroSpamTotal: number;
  total: number;

  method: PaymentMethod;
  identity: IdentityMode;
  tiktokUsername?: string;
  tiktokPhotoUrl?: string;

  paymongoCheckoutId?: string;
  paymongoLinkId?: string;
  paymongoPaymentId?: string;
};

/**
 * Tiny file-backed order store. Zero native deps, survives dev restarts and
 * works on a single Node host (VPS / Vercel with a mounted volume). Swap
 * `readAll` / `writeAll` for Postgres or Vercel KV in production if you scale.
 */
const DATA_DIR = process.env.ORDER_DATA_DIR || path.join(process.cwd(), ".data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

type DB = { orders: Order[] };

function readAll(): DB {
  try {
    const raw = fs.readFileSync(ORDERS_FILE, "utf8");
    const parsed = JSON.parse(raw) as DB;
    if (!Array.isArray(parsed.orders)) return { orders: [] };
    return parsed;
  } catch {
    return { orders: [] };
  }
}

function writeAll(db: DB) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${ORDERS_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, ORDERS_FILE);
}

export function newReference(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let body = "";
  const bytes = crypto.randomBytes(6);
  for (const byte of bytes) body += alphabet[byte % alphabet.length];
  return `DB-${body}`;
}

export function createOrder(input: Omit<Order, "id" | "reference" | "createdAt" | "status">): Order {
  const db = readAll();
  const reference = newReference();
  const order: Order = {
    ...input,
    id: crypto.randomUUID(),
    reference,
    createdAt: new Date().toISOString(),
    status: "pending",
  };
  db.orders.push(order);
  writeAll(db);
  return order;
}

export function getOrderByReference(reference: string): Order | undefined {
  return readAll().orders.find((order) => order.reference === reference);
}

export function getOrderById(id: string): Order | undefined {
  return readAll().orders.find((order) => order.id === id);
}

export function updateOrder(
  reference: string,
  patch: Partial<Order>,
): Order | undefined {
  const db = readAll();
  const index = db.orders.findIndex((order) => order.reference === reference);
  if (index === -1) return undefined;
  db.orders[index] = { ...db.orders[index], ...patch };
  writeAll(db);
  return db.orders[index];
}

/** Public, privacy-safe view of an order (used by the checkout page + tracking). */
export function publicOrder(order: Order) {
  return {
    reference: order.reference,
    status: order.status,
    createdAt: order.createdAt,
    paidAt: order.paidAt ?? null,
    currentLabel: RANK_BY_KEY[order.currentRank].name,
    currentStars: order.currentStars,
    desiredLabel: RANK_BY_KEY[order.desiredRank].name,
    targetStars: order.targetStars,
    starsToGain: order.starsToGain,
    heroSpam: order.heroSpam,
    heroName: order.heroName,
    subtotal: order.subtotal,
    heroSpamTotal: order.heroSpamTotal,
    total: order.total,
    method: order.method,
    identity: order.identity,
  };
}

/** The identity a client asked to display, only ever revealed after payment. */
export function publicIdentity(order: Order) {
  if (order.status !== "paid" || order.identity !== "show") return null;
  if (!order.tiktokUsername) return null;
  return {
    username: order.tiktokUsername,
    photoUrl: order.tiktokPhotoUrl || null,
    currentRank: order.currentRank,
    currentStars: order.currentStars,
    desiredRank: order.desiredRank,
    targetStars: order.targetStars,
    pricePerStar: PRICE_TABLE[order.currentRank],
  };
}
