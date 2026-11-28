export default async function run(page) {
  const errs = [];
  page.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 150)));
  page.on("requestfailed", (r) => errs.push("FAIL " + r.url().slice(0, 90)));

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.locator("#calculator").scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);

  await page.getByRole("button", { name: /Pay with QR Code/i }).click();
  await page.waitForSelector("[role=dialog]");
  await page.waitForTimeout(1800);

  const out = await page.evaluate(() => {
    const dlg = document.querySelector("[role=dialog]");
    const img = dlg.querySelector("img");
    const b = img.getBoundingClientRect();
    const text = dlg.innerText;
    return {
      imgSrc: img.getAttribute("src"),
      natural: [img.naturalWidth, img.naturalHeight],
      fullyVisible: b.top >= 0 && b.bottom <= window.innerHeight,
      hasName: text.includes("JEFF WENSLEY P."),
      hasNumber: text.includes("+639949149636"),
      hasMasked: /\*{2}|Je\*f|994 914/.test(text),
    };
  });
  out.errors = errs;
  await page.screenshot({ path: "qr-final.png" });
  return out;
}
