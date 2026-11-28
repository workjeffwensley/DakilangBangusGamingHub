export default async function run(page) {
  const errs = [];
  page.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 120)));

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.waitForTimeout(1300);

  const out = await page.evaluate(() => {
    const serviceLis = [...document.querySelectorAll("#top ul")][0].querySelectorAll("li");
    const services = [...serviceLis].map((li) => ({
      text: li.innerText.replace(/\s+/g, " "),
      icons: li.querySelectorAll("svg").length,
    }));

    const trustUl = [...document.querySelectorAll("#top ul")][1];
    const trust = [...trustUl.querySelectorAll("li")].map((li) => {
      const r = li.getBoundingClientRect();
      return {
        text: li.innerText.trim(),
        icons: li.querySelectorAll("svg").length,
        top: Math.round(r.top),
        cursor: getComputedStyle(li).cursor,
        border: getComputedStyle(li).borderStyle,
        bg: getComputedStyle(li).backgroundColor,
      };
    });

    const sameRow = trust.length === 3 && new Set(trust.map((t) => t.top)).size === 1;

    return {
      services,
      trust,
      trustSameRow: sameRow,
      trustClickable: [...trustUl.querySelectorAll("li")].some(
        (li) => li.tagName === "BUTTON" || li.querySelector("a,button") || li.getAttribute("role") === "button",
      ),
    };
  });

  out.errors = errs;
  await page.screenshot({ path: "tabs-v3.png", clip: { x: 0, y: 0, width: 1440, height: 720 } });
  return out;
}
