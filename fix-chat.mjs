import fs from "node:fs";

const f = "components/SupportChat.tsx";
let s = fs.readFileSync(f, "utf8");

// Locate the broken <p ...> line by its start, then rebuild through its </p>.
const start = s.indexOf('              <p className="flex items-center gap-1 text-[10px] font-bold text[#9CF5D2]".replace(');
if (start === -1) throw new Error("broken label line not found");

const close = s.indexOf("</p>", start);
if (close === -1) throw new Error("closing </p> not found");
const end = close + "</p>".length;

const lineEnd = s.indexOf("\n", start);
console.log("BROKEN START LINE:", JSON.stringify(s.slice(start, lineEnd + 1)).slice(0, 200));
console.log("BROKEN BODY:", JSON.stringify(s.slice(lineEnd, end)));

const EOL = s.includes("\r\n") ? "\r\n" : "\n";
const replacement = [
  '              <p className="flex items-center gap-1 text-[10px] font-bold text-[#9CF5D2]">',
  '                <span className="h-1.5 w-1.5 animate-twinkle rounded-full bg-xmas-green" />',
  '                Online \u00b7 knows all site prices',
  '              </p>',
].join(EOL);

s = s.slice(0, start) + replacement + s.slice(end);
fs.writeFileSync(f, s, "utf8");
console.log("repaired");
