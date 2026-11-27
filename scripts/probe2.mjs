const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const html = await (await fetch("https://www.tiktok.com/embed/@dakilangbangus?lang=en", {
  headers: { "user-agent": UA },
})).text().then((t) => t.replace(/&amp;/g, "&"));

// The fully signed URL (query intact)
const signed = html.match(/https:\/\/p\d+-common-sign\.tiktokcdn\.com\/tos-alisg-avt[^"\\ ]+/i)[0];
console.log("signed tail:", signed.slice(-90));

const base = signed.split("?")[0];
const query = signed.split("?")[1];

// Signature covers a path, so try each size template with the same query.
const templates = [
  "~tplv-tiktokx-cropcenter:100:100.jpeg",
  "~tplv-tiktokx-cropcenter:1080:1080.jpeg",
  "~tplv-tiktokx-cropcenter:720:720.jpeg",
  "~tplv-tiktokx-cropcenter:480:480.jpeg",
  "~tplv-tiktokx-cropcenter:300:300.jpeg",
  "~tplv-tiktokx-cropcenter:200:200.jpeg",
  "~tplv-tiktokx-origin.image",
  "~tplv-tiktokx-origin.jpeg",
];

for (const tpl of templates) {
  const url = `${base.replace(/~tplv[^/]*$/, "")}${tpl}?${query}`;
  try {
    const r = await fetch(url, { headers: { "user-agent": UA, referer: "https://www.tiktok.com/" } });
    const buf = Buffer.from(await r.arrayBuffer());
    let dims = "";
    if (r.ok && buf.length > 100) {
      // Read JPEG SOF dimensions
      for (let i = 2; i < buf.length - 9; i++) {
        if (buf[i] === 0xff && (buf[i + 1] === 0xc0 || buf[i + 1] === 0xc2)) {
          dims = `${buf.readUInt16BE(i + 7)}x${buf.readUInt16BE(i + 5)}`;
          break;
        }
      }
    }
    console.log(r.status, String(buf.length).padStart(7), dims.padEnd(10), tpl);
  } catch (e) {
    console.log("ERR", e.message.slice(0, 40), tpl);
  }
}
