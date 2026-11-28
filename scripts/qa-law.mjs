export default async function run(page) {
  const errs = [];
  page.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 120)));

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.locator("#calculator").scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);

  const out = await page.evaluate(() => {
    const body = document.body.innerText;
    return {
      hasNotice: body.includes("Data Privacy."),
      hasRA: body.includes("Republic Act No. 10173"),
      hasActName: body.includes("Data Privacy Act of 2012"),
      hasSec12: body.includes("Sec. 12[a]"),
      hasSec16: body.includes("Sec. 16"),
      hasNPC: body.includes("National Privacy Commission"),
      order: body.indexOf("Data Privacy.") < body.indexOf("Republic Act No. 10173"),
    };
  });
  out.errors = errs;

  // Screenshot the identity section
  const el = await page.$("text=Data Privacy.");
  const box = await el.boundingBox();
  await page.screenshot({
    path: "privacy-law.png",
    clip: { x: Math.max(0, box.x - 40), y: Math.max(0, box.y - 260), width: 780, height: 420 },
  });
  return out;
}
