export default async function run(page, ui) {
  const footer = page.locator("footer").first();
  await footer.scrollIntoViewIfNeeded();
  const text = await footer.innerText();
  const html = await footer.innerHTML();
  const body = await page.locator("body").innerText();
  await page.screenshot({ path: ".qa-footer.png", fullPage: false });

  const count = (hay) => (hay.match(/\[object Object\]/g) || []).length;

  return {
    footerText: text.replace(/\n+/g, " | "),
    objectObjectInFooter: count(text),
    objectObjectInHtml: count(html),
    objectObjectOnPage: count(body),
    serviceLine: (text.split("\n").find((l) => /Pilot Service/.test(l)) || "").trim(),
  };
}
