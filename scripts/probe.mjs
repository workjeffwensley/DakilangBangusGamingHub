const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const html = await (await fetch("https://www.tiktok.com/embed/@dakilangbangus?lang=en", {
  headers: { "user-agent": UA, "accept-language": "en-US,en;q=0.9" },
})).text();

// Every avatar-ish URL in the payload, with its size template
const urls = [...new Set([...html.matchAll(/https:\/\/[^"'\\ ]*?(?:avt|avatar)[^"'\\ ]*/gi)].map((m) => m[0]))];
console.log("=== avatar urls ===");
urls.slice(0, 10).forEach((u) => console.log(u.slice(0, 220)));
