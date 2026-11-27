export default async function run(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  const out = { title: await page.title() };

  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 450) {
    await page.evaluate((p) => window.scrollTo(0, p), y);
    await page.waitForTimeout(110);
  }
  await page.waitForTimeout(2500);

  out.reveals = await page.evaluate(() => ({
    total: document.querySelectorAll(".reveal").length,
    visible: document.querySelectorAll(".reveal.is-visible").length,
  }));

  out.avatars = await page.evaluate(() =>
    [...document.querySelectorAll("img")]
      .filter((i) => (i.getAttribute("src") || "").includes("api/tiktok/avatar"))
      .map((i) => ({ src: i.getAttribute("src"), w: i.naturalWidth, ok: i.naturalWidth > 50 })),
  );

  await page.locator("#calculator").scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  out.tabs = await page.evaluate(() => {
    const a = document.querySelector('[aria-label="Current Rank"]').getBoundingClientRect();
    const b = document.querySelector('[aria-label="Desired Rank"]').getBoundingClientRect();
    return { sameRow: Math.abs(a.top - b.top) < 4, gap: Math.round(b.left - a.right) };
  });

  await page.getByRole("button", { name: /Pay with QR Code/i }).click();
  await page.waitForSelector("[role=dialog]");
  await page.waitForTimeout(1800);
  out.qr = await page.evaluate(() => {
    const dlg = document.querySelector("[role=dialog]");
    const img = dlg.querySelector("img");
    const b = img.getBoundingClientRect();
    return {
      top: Math.round(b.top),
      h: Math.round(b.height),
      visible: b.top >= 0 && b.bottom <= window.innerHeight,
      natural: [img.naturalWidth, img.naturalHeight],
      inBody: dlg.parentElement === document.body,
    };
  });
  await page.screenshot({ path: "final-qr.png" });

  return out;
}
