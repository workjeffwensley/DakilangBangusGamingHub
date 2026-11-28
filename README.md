# 🎄 Dakilang Bangus Gaming Hub

A one-page, fully responsive **Christmas-themed** MLBB pilot-service site with a
live order calculator, PayMongo payments (GCash + QR Ph), an AI support chat and
a DTI registration showcase.

- **Next.js 15** (App Router) — frontend + backend (route handlers)
- **Tailwind CSS** — cartoon red/green/blue Christmas styling
- **TypeScript** — strict mode
- **PayMongo** — GCash hosted checkout + QR Ph

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

The site works immediately in **DEMO mode**: payments are simulated so you can
walk through checkout → Order ID → confirmation. To accept real money, copy
`.env.example` to `.env.local` and add your PayMongo keys.

## Environment

| Variable | Purpose |
| --- | --- |
| `PAYMONGO_SECRET_KEY` | `sk_test_…` / `sk_live_…`. Empty = demo mode. |
| `PAYMONGO_WEBHOOK_SECRET` | Verifies webhook signatures (recommended). |
| `NEXT_PUBLIC_BASE_URL` | Public origin used for payment redirects. |
| `OPENAI_API_KEY` | Optional. Upgrades the chat to an LLM grounded on site data. |
| `ORDER_DATA_DIR` | Optional path for the JSON order store. |

## Payments

### GCash
`POST /api/checkout` creates a PayMongo **Checkout Session** with
`payment_method_types: ["gcash"]` and redirects to `checkout_url`.

### QR Ph
The same endpoint creates a **Payment Intent** with `payment_method_allowed:
["qrph"]`, attaches a `qrph` payment method and returns
`next_action.code.image_url` — shown in the QR modal together with the total.

### Webhook
Point PayMongo at:

```
POST https://your-domain.com/api/webhooks/paymongo
```

Subscribe to `checkout_session.payment.paid` and `payment.paid`. The handler
verifies the `Paymongo-Signature` header and flips the order to `paid`.

### Confirmation
`GET /api/orders/:reference` returns the order status. The confirmation page
polls it and also double-checks PayMongo directly, so a delayed webhook never
leaves a paid client stuck on "waiting".

## Client reviews (`/api/reviews`)

Under **Recent Clients** every review shows the reviewer's TikTok handle, a star
total and the breakdown (5★ → 1★) used as a filter.

Flow enforced by the API, not just the UI:

1. `GET /api/reviews` returns `{ reviews, summary }`.
2. The client types their TikTok username; the form calls `/api/tiktok` to
   confirm the account exists. Unverified handles cannot be rated.
3. `POST /api/reviews` re-verifies the handle server-side, then requires a
   **1–5 star rating** and a **comment of 10–400 characters**.
4. One review per TikTok account (`409` on a duplicate).

Reviews live in `.data/reviews.json` through `lib/feedback.ts`; the store
falls back to memory if the filesystem is read-only. Seeded demo reviews are
removed as real ones arrive (seeds are never written back to disk).

## Pricing engine (`lib/pricing.ts`)

Shared by the UI, the API and the AI chat, so numbers can never drift:

| Rank | Stars | Per star |
| --- | --- | --- |
| Epic | 0–25 | ₱10.00 |
| Legend | 0–25 | ₱15.00 |
| Mythic | 1–24 | ₱20.00 |
| Mythical Honor | 25–49 | ₱30.00 |
| Mythical Glory | 50–99 | ₱40.00 |
| Mythical Immortal | 100+ | ₱50.00 |

Hero Spam adds **₱10.00 per star** (hero name required).

The quote walks one global star counter tier by tier, so crossing ranks produces
a separate line per rank, lowest rank first, and `starsToGain` is always exact.
All money is handled in integer centavos.

```ts
calculateQuote({ currentRank: "legend", currentStars: 20,
                 desiredRank: "mythic", targetStars: 10 })
// Legend 5 × ₱15.00 = ₱75.00
// Mythic 10 × ₱20.00 = ₱200.00
// starsToGain 15 · subtotal ₱275.00
```

## AI support chat

`POST /api/chat` → `lib/assistant.ts`.

By default it answers deterministically from `lib/knowledge.ts` (all prices,
rank rules, payment steps, DTI details) and **runs the real pricing engine** for
"how much" questions. Add `OPENAI_API_KEY` to use an LLM with the same
knowledge base as grounding context — no code change needed.

## Structure

```
app/
  page.tsx                    one-page site
  checkout/[reference]/       order confirmation
  api/quote/                  pricing engine
  api/checkout/               PayMongo GCash + QR Ph
  api/orders/[reference]/     status polling
  api/webhooks/paymongo/      signature-verified webhook
  api/chat/                   support chat
  api/reviews/                client ratings + feedback
components/                   snow, lights, reveal, calculator, chat …
lib/
  pricing.ts                  ranks + pricing engine
  site.ts                     business facts
  knowledge.ts                chat knowledge base
  assistant.ts                chat logic
  orders.ts                   JSON order store
  feedback.ts                 review store + star summary
  http.ts                     safe JSON parsing for client fetches
  paymongo.ts                 PayMongo client
public/images/                rank icons + profile art
```

## Notes

- Orders are stored in `.data/orders.json` (no native deps). Swap
  `lib/orders.ts` for Postgres/KV when you scale horizontally.
- Every card container fades in on scroll via `IntersectionObserver`, and all
  motion is disabled under `prefers-reduced-motion`.
- Snowfall is CSS-only (70 flakes, no canvas, no layout thrash).
