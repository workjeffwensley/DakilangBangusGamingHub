export default async function run(page, ui) {
  await page.getByRole("button", { name: /open support chat/i }).first().click();
  await page.waitForSelector('[role="dialog"]', { timeout: 20000 });
  await page.waitForTimeout(700);

  await page.evaluate(() => {
    const el = document.getElementById("calculator");
    if (el) window.scrollTo(0, el.offsetTop - 60);
  });
  await page.waitForTimeout(400);
  await page.getByRole("dialog").getByPlaceholder(/Ask about prices/i).fill("How much from Epic to Legend?");
  await page.getByRole("button", { name: /send message/i }).click();
  await page.waitForTimeout(2600);

  const snap = (loc) =>
    loc.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { color: cs.color, bg: cs.backgroundColor, size: cs.fontSize, text: (el.innerText || "").slice(0, 40) };
    });

  const d = page.getByRole("dialog");
  await page.screenshot({ path: ".qa-chat-final.png" });

  return {
    panel: await snap(d),
    online: await snap(d.getByText(/Online/i).first()),
    input: await snap(d.getByPlaceholder(/Ask about prices/i)),
    bot: await snap(d.locator(".chat-bubble").first()),
    user: await snap(d.locator(".chat-bubble").last()),
    panelText: (await d.innerText()).replace(/\n+/g, " | ").slice(0, 260),
  };
}
