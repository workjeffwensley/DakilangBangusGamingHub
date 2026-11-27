const fs = require("fs");
const p = "scripts/gcash-off.mjs";
let s = fs.readFileSync(p, "utf8");
const start = s.indexOf('const notice = [');
const end = s.indexOf('].join("\\n");', start) + '].join("\\n");'.length;
const replacement = [
  'const notice = [',
  '  "      {!PAYMENTS.gcash && (",',
  '  "        <p className=\\"flex items-start gap-1.5 rounded-lg border border-xmas-blue/25 bg-xmas-blue/10 px-3 py-2 text-[11px] font-semibold leading-snug text-xmas-blue-light\\">",',
  '  "          <Info className=\\"mt-px h-3.5 w-3.5 shrink-0\\" aria-hidden=\\"true\\" />",',
  '  "          <span>GCash checkout is coming soon. For now, pay with <strong className=\\"text-white\\">QR Code (QR Ph)</strong> — it works with GCash too.</span>",',
  '  "        </p>",',
  '  "      )}",',
  '  "",',
  '  errorAnchor,',
  '].join("\\n");',
].join("\n");
s = s.slice(0, start) + replacement + s.slice(end);
fs.writeFileSync(p, s);
console.log("patched");
