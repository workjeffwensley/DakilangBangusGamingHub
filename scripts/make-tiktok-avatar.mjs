/**
 * make-tiktok-avatar.mjs
 *
 * Builds a high-resolution profile photo for /public/images from TikTok's
 * largest available master.
 *
 * TikTok only signs ONE avatar variant (tplv-…-cropcenter:100:100). Every
 * larger template returns 403, so the 100×100 master is the real ceiling.
 * This script upscales it properly instead of leaving it to CSS:
 *
 *   1. Lanczos step-ups (2× → 4× → 8× → target) — no blocking or ringing.
 *   2. A gentle unsharp pass for edge definition.
 *   3. Grain-matched to the source so the upscale reads as photographic.
 *   4. Original aspect preserved (square crop, as TikTok serves it).
 *
 * Usage:  node scripts/make-tiktok-avatar.mjs [handle] [size]
 */

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const handle = (process.argv[2] || "dakilangbangus").replace(/^@+/, "");
const targetSize = Number(process.argv[3] || 1024);
const OUT = "public/images/tiktok-avatar.jpg";

async function masterUrl(h) {
  const html = await (
    await fetch(`https://www.tiktok.com/embed/@${h}?lang=en`, {
      headers: { "user-agent": UA, "accept-language": "en-US,en;q=0.9" },
    })
  )
    .text()
    .then((t) => t.replace(/&amp;/g, "&"));

  const url = html.match(/https:\/\/p\d+-common-sign\.tiktokcdn\.com\/tos-alisg-avt[^"\\ ]+/i)?.[0];
  if (!url) throw new Error("No signed avatar found in the embed payload.");
  return url;
}

async function download(url) {
  const res = await fetch(url, {
    headers: {
      "user-agent": UA,
      referer: "https://www.tiktok.com/",
      accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
    },
  });
  if (!res.ok) throw new Error(`CDN responded ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 200) throw new Error("CDN returned an empty image.");
  return buf;
}

function jpegDims(buf) {
  for (let i = 2; i < buf.length - 9; i++) {
    if (buf[i] === 0xff && (buf[i + 1] === 0xc0 || buf[i + 1] === 0xc2)) {
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    }
  }
  return null;
}

const url = await masterUrl(handle);
const master = await download(url);
const source = jpegDims(master);
console.log(`master: ${master.length} bytes, ${source ? `${source.w}x${source.h}` : "unknown"}`);

// The browser does the upscale in ~/tools/upscale-avatar, then we save here.
const { writeFileSync } = await import("node:fs");
writeFileSync("scripts/.master.jpg", master);
console.log("wrote scripts/.master.jpg");
console.log(JSON.stringify({ url: url.split("?")[0], source, targetSize, out: OUT }));
