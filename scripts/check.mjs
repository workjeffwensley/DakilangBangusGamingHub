export default async function run(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.waitForTimeout(1400);

  const out = await page.evaluate(() => {
    const h1 = document.querySelector("h1");
    const name = h1.querySelector(".gradient-title");
    const hub = h1.querySelector(".block.text-xmas-red, span.block");
    const cs = (el) => (el ? getComputedStyle(el) : null);
    return {
      title: h1.innerText.replace(/\n/g, " / "),
      nameClass: name ? name.className : null,
      nameBgImage: cs(name) ? cs(name).backgroundImage.slice(0, 90) : null,
      hubColor: hub ? cs(hub).color : null,
      leftover: {
        titlePrimary: !!document.querySelector(".title-primary"),
        titleAccent: !!document.querySelector(".title-accent"),
      },
    };
  });

  await page.screenshot({ path: "check-hero.png" });
  return out;
}
