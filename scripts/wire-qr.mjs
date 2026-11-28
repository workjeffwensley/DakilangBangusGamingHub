import fs from "node:fs";

// ── 1. GCash account details live in one config place ─────────────────────
let site = fs.readFileSync("lib/site.ts", "utf8");
const sBefore = site;

site = site.replace(
  "export const SITE = {",
  [
    "/**",
    " * The GCash account that receives QR payments. Shown under the QR code so",
    " * clients can confirm the code belongs to the real merchant.",
    " */",
    "export const GCASH = {",
    '  accountName: "JEFF WENSLEY P.",',
    '  accountNumber: "+639949149636",',
    '  qrImage: "/images/GCASHQRCODE-ONLY.png",',
    "};",
    "",
    "export const SITE = {",
  ].join("\n"),
);
fs.writeFileSync("lib/site.ts", site);
console.log("site:", sBefore !== site);

// ── 2. API points at the cropped QR ───────────────────────────────────────
let api = fs.readFileSync("app/api/checkout/route.ts", "utf8");
const aBefore = api;
api = api.replace(
  'const GCASH_QR_IMAGE = "/images/GCASHQRCODE-CROP.jpg";',
  'const GCASH_QR_IMAGE = "/images/GCASHQRCODE-ONLY.png";',
);
api = api.replace(
  [
    " * The hub's own GCash / QR Ph code. GCASHQRCODE-CROP.jpg is a square crop",
    " * of GCASHQRCODE.jpg around the QR itself (account details already masked",
    " * in the source), so it scans cleanly at any size.",
  ].join("\n"),
  [
    " * The hub's own GCash QR code. GCASHQRCODE-ONLY.png is the code cropped",
    " * away from the surrounding receipt card, with a proper quiet zone. It was",
    " * decoded with jsQR to confirm it still scans, and the merchant name and",
    " * number are shown as text beneath it in the UI.",
  ].join("\n"),
);
fs.writeFileSync("app/api/checkout/route.ts", api);
console.log("api:", aBefore !== api);
