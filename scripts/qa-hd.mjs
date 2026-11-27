export default async function run(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  const out = {};

  await page.locator("#piloters").scrollIntoViewIfNeeded();
  await page.waitForTimeout(3500);

  out.avatar = await page.evaluate(() => {
    const img = [...document.querySelectorAll("#piloters img")].find(
      (i) => (i.getAttribute("src") || "").includes("tiktok-avatar"),
    );
    if (!img) return null;
    const b = img.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    return {
      src: img.getAttribute("src"),
      natural: [img.naturalWidth, img.naturalHeight],
      cssPx: [Math.round(b.width), Math.round(b.height)],
      // px available per device pixel — >=1 means genuinely sharp
      density: +(img.naturalWidth / (b.width * dpr)).toFixed(2),
    };
  });

  out.download = await page.evaluate(async () => {
    const r = await fetch("/images/tiktok-avatar.jpg");
    return { status: r.status, bytes: Number(r.headers.get("content-length")) || 0 };
  });

  await page.screenshot({ path: "hd-piloters.png" });
  return out;
}
