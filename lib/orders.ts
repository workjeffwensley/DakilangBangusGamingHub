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
 * works on a single Node host (VPS, or a serverless host with a mounted
 * volume / writable ORDER_DATA_DIR). Swap `readAll` / `writeAll` for Postgres
 * or Vercel KV in production if you scale.
 */
const DATA_DIR = process.env.ORDER_DATA_DIR || path.join(process.cwd(), ".data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

type DB = { orders: Order[] };

/**
 * In-memory mirror. Serverless filesystems (Vercel, Netlify, …) are read-only
 * or wiped between invocations, so when a write fails we still return a valid
 * order to the caller — payment must never crash because of bookkeeping.
 */
const memory = new Map<string, Order>();
let lastWriteError: Error | null = null;

/** True when the store could not be persisted (read-only host, quota, …). */
export function lastStoreError(): string | null {
  return lastWriteError ? lastWriteError.message : null;
}

function readAll(): DB {
  try {
    const raw = fs.readFileSync(ORDERS_FILE, "utf8");
    const parsed = JSON.parse(raw) as DB;
    if (!Array.isArray(parsed.orders)) return { orders: [...memory.values()] };
    for (const order of parsed.orders) memory.set(order.reference, order);
    return parsed;
  } catch {
    return { orders: [...memory.values()] };
  }
}

function writeAll(db: DB) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${ORDERS_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
    fs.renameSync(tmp, ORDERS_FILE);
    lastWriteError = null;
  } catch (error) {
    // Keep the order in memory so the checkout flow keeps working, and log the
    // real reason once so it shows up in the host's runtime logs.
    lastWriteError = error instanceof Error ? error : new Error(String(error));
    console.error(
      `[orders] Could not persist to ${ORDERS_FILE}: ${lastWriteError.message}`,
    );
  }
}

/**
 * Cryptographically random, human-readable order reference. Every call returns
 * a different value, so no reference is ever reused between orders.
 */
export function newReference(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let body = "";
  const bytes = crypto.randomBytes(6);
  for (const byte of bytes) body += alphabet[byte % alphabet.length];
  return `DB-${body}`;
}

/** A reference that is not already in the store. */
function freshReference(existing: Order[]): string {
  const taken = new Set(existing.map((order) => order.reference));
  for (const reference of memory.keys()) taken.add(reference);
  let reference = newReference();
  while (taken.has(reference)) reference = newReference();
  return reference;
}

export function createOrder(input: Omit<Order, "id" | "reference" | "createdAt" | "status">): Order {
  const db = readAll();
  const reference = freshReference(db.orders);
  const order: Order = {
    ...input,
    id: crypto.randomUUID(),
    reference,
    createdAt: new Date().toISOString(),
    status: "pending",
  };
  db.orders.push(order);
  memory.set(reference, order);
  writeAll(db);
  return order;
}

export function getOrderByReference(reference: string): Order | undefined {
  return readAll().orders.find((order) => order.reference === reference) ?? memory.get(reference);
}

export function getOrderById(id: string): Order | undefined {
  return readAll().orders.find((order) => order.id === id);
}

/**
 * QR Ph dynamic codes are paid through a Payment Intent whose id is stored as
 * `paymongoLinkId` (the webhook's qrph_settled event carries no reference).
 */
export function findByPaymongoLinkId(intentId: string): Order | undefined {
  return (
    readAll().orders.find((order) => order.paymongoLinkId === intentId) ??
    [...memory.values()].find((order) => order.paymongoLinkId === intentId)
  );
}

export function updateOrder(
  reference: string,
  patch: Partial<Order>,
): Order | undefined {
  const db = readAll();
  const index = db.orders.findIndex((order) => order.reference === reference);
  const base = index === -1 ? memory.get(reference) : db.orders[index];
  if (!base) return undefined;
  const updated: Order = { ...base, ...patch };
  if (index === -1) db.orders.push(updated);
  else db.orders[index] = updated;
  memory.set(reference, updated);
  writeAll(db);
  return updated;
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
