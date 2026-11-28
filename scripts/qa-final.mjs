export default async function run(page) {
  const errs = [];
  page.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 150)));
  page.on("requestfailed", (r) => errs.push("FAIL " + r.url().slice(0, 90)));

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.locator("#calculator").scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);

  // Give it a non-default total so the amount copy is meaningful.
  await page.locator("#current-rank").selectOption("legend");
  await page.locator("#current-stars").fill("0");
  await page.locator("#desired-rank").selectOption("mythic");
  await page.locator("#desired-stars").fill("20");
  await page.waitForTimeout(400);

  await page.getByRole("button", { name: /Pay with QR Code/i }).click();
  await page.waitForSelector("[role=dialog]");
  await page.waitForTimeout(1800);

  const out = await page.evaluate(() => {
    const dlg = document.querySelector("[role=dialog]");
    const img = dlg.querySelector("img");
    const b = img.getBoundingClientRect();
    const text = dlg.innerText;
    return {
      title: (text.match(/Scan with GCash to pay/) || [null])[0],
      noQrPhInTitle: !/Scan to pay with QR Ph/.test(text),
      subtitle: (text.match(/Confirm the name and number[^\n]*/) || [null])[0],
      warning: (text.match(/Send exactly[^\n]*|Your GCash app may show[^\n]*/) || [null])[0],
      total: (text.match(/₱[\d,]+\.\d{2}/g) || []).slice(0, 3),
      imgVisible: b.top >= 0 && b.bottom <= window.innerHeight,
      name: text.includes("JEFF WENSLEY P."),
      number: text.includes("+639949149636"),
      mojibake: /\u00e2|\u2192\u2019/.test(text),
    };
  });
  out.errors = errs;
  await page.screenshot({ path: "qr-done.png" });
  return out;
}
