export default async function run(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.locator("#piloters").scrollIntoViewIfNeeded();
  await page.waitForTimeout(4000);

  return await page.evaluate(() => {
    const sec = document.querySelector("#piloters");
    const imgs = [...sec.querySelectorAll("img")].map((i) => ({
      src: (i.getAttribute("src") || "").slice(0, 60),
      w: i.naturalWidth,
      h: i.naturalHeight,
      complete: i.complete,
      box: [Math.round(i.getBoundingClientRect().width), Math.round(i.getBoundingClientRect().height)],
    }));
    const ring = sec.querySelector('[title*="TikTok"]');
    return {
      imgCount: imgs.length,
      imgs,
      ringHtml: ring ? ring.outerHTML.slice(0, 400) : "no ring div",
    };
  });
}
