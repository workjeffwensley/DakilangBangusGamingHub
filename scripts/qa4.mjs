export default async function run(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });

  const out = {};
  out.title = await page.title();

  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 450) {
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(1000);

  out.reveals = await page.evaluate(() => ({
    total: document.querySelectorAll(".reveal").length,
    visible: document.querySelectorAll(".reveal.is-visible").length,
    hidden: [...document.querySelectorAll(".reveal:not(.is-visible)")].map((e) =>
      e.textContent.trim().slice(0, 30),
    ),
  }));

  // Rank tabs on one row?
  out.rankTabsRow = await page.evaluate(() => {
    const a = document.querySelector('[aria-label="Current Rank"]').getBoundingClientRect();
    const b = document.querySelector('[aria-label="Desired Rank"]').getBoundingClientRect();
    return {
      sameRow: Math.abs(a.top - b.top) < 4,
      leftRight: b.left > a.right - 10,
      aTop: Math.round(a.top),
      bTop: Math.round(b.top),
    };
  });

  // Mythic note gone?
  out.mythicNoteGone = (await page.getByText(/In Mythic and above your stars decide/).count()) === 0;

  // Services
  out.services = await page.evaluate(() =>
    [...document.querySelectorAll("#top ul li")]
      .map((li) => li.innerText.replace(/\n+/g, " "))
      .filter((t) => /Pilot|Tournament|Top-up/.test(t)),
  );

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(900);
  await page.screenshot({ path: "v-hero.png" });

  // Calculator row
  await page.locator("#calculator").scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await page.screenshot({ path: "v-tabs.png" });

  // TikTok username → live avatar
  await page.getByRole("button", { name: "Show Identity" }).click();
  await page.waitForTimeout(300);
  await page.locator("#ttUser").fill("dakilang_bangus");
  await page.waitForTimeout(6000);

  out.tiktokApi = await page.evaluate(async () => {
    const r = await fetch("/api/tiktok?handle=dakilang_bangus");
    return await r.json();
  });
  out.tiktokIframes = await page.evaluate(
    () => document.querySelectorAll('iframe[title="TikTok profile photo"]').length,
  );
  await page.screenshot({ path: "v-identity.png" });

  // QR modal with the GCash code
  await page.getByRole("button", { name: /Pay with QR Code/i }).click();
  await page.waitForSelector("[role=dialog]");
  await page.waitForTimeout(1200);
  out.qrSrc = await page.evaluate(() => {
    const img = document.querySelector("[role=dialog] img");
    return { src: img && img.getAttribute("src"), w: img && img.naturalWidth };
  });
  await page.screenshot({ path: "v-qr.png" });
  await page.keyboard.press("Escape");

  // Piloters: HD slideshow + Global Caliber avatar
  await page.locator("#piloters").scrollIntoViewIfNeeded();
  await page.waitForTimeout(4000);
  out.slide = await page.evaluate(() => {
    const img = [...document.querySelectorAll("#piloters img")].find((i) =>
      /BANGUS/.test(i.getAttribute("src") || ""),
    );
    return img
      ? {
        src: img.getAttribute("src"),
        naturalW: img.naturalWidth,
        attrs: !!(img.getAttribute("srcset") || img.src.includes("_next/image")),
      }
      : null;
  });
  await page.screenshot({ path: "v-piloters.png" });

  // Mobile
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await page.locator("#calculator").scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await page.screenshot({ path: "v-mobile.png" });
  out.mobileOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );

  return out;
}
