export default async function run(page) {
  const errs = [];
  page.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 120)));

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.waitForTimeout(1300);

  const out = await page.evaluate(() => {
    const lists = [...document.querySelectorAll("#top ul")];
    const services = [...lists[0].querySelectorAll("li")].map((li) => {
      const cs = getComputedStyle(li);
      return {
        text: li.innerText.replace(/\s+/g, " "),
        border: cs.borderStyle + " " + cs.borderColor,
        bg: cs.backgroundColor,
      };
    });
    const trust = [...document.querySelectorAll("#top .tile")].map((d) => ({
      text: d.innerText.trim(),
      border: getComputedStyle(d).borderStyle,
    }));
    return { services, trust };
  });

  out.errors = errs;
  await page.screenshot({ path: "hero-tabs.png", clip: { x: 0, y: 0, width: 1440, height: 760 } });

  // Mobile check: tabs should stack
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: "hero-tabs-mobile.png" });
  return out;
}
