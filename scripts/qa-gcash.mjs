export default async function run(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.locator("#calculator").scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);

  const out = await page.evaluate(() => {
    const btns = [...document.querySelectorAll("button")];
    const gcash = btns.find((b) => /Pay with GCash/.test(b.textContent));
    const qr = btns.find((b) => /Pay with QR Code/.test(b.textContent));
    const cs = gcash ? getComputedStyle(gcash) : null;
    return {
      gcashText: gcash ? gcash.innerText.replace(/\s+/g, " ").trim() : null,
      gcashDisabled: gcash ? gcash.disabled : null,
      gcashCursor: cs ? cs.cursor : null,
      gcashOpacity: cs ? cs.opacity : null,
      gcashTitle: gcash ? gcash.title : null,
      qrText: qr ? qr.innerText.replace(/\s+/g, " ").trim() : null,
      qrDisabled: qr ? qr.disabled : null,
      notice: (document.body.innerText.match(/GCash checkout is coming soon[^\n]*/) || [null])[0],
    };
  });

  // Clicking GCash must do nothing at all.
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /Pay with GCash/.test(x.textContent));
    b.click();
  });
  await page.waitForTimeout(1200);
  out.urlAfterClick = page.url();
  out.dialogAfterClick = !!(await page.$("[role=dialog]"));

  // QR must still work.
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /Pay with QR Code/.test(x.textContent));
    b.click();
  });
  await page.waitForTimeout(2200);
  out.qrOpened = !!(await page.$("[role=dialog]"));

  await page.keyboard.press("Escape");
  await page.evaluate(() => window.scrollBy(0, -140));
  await page.waitForTimeout(400);
  await page.screenshot({ path: "gcash-soon.png" });

  return out;
}
