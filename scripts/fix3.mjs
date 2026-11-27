import fs from "node:fs";

const p = "components/Calculator.tsx";
let lines = fs.readFileSync(p, "utf8").split(/\r?\n/);

// Remove the first (duplicate) QR button: the one immediately after our GCash
// button. Identify by a QR button that sits before the notice.
const noticeIdx = lines.findIndex((l) => l.includes("GCash checkout is coming soon. For now"));
const qrIndices = [];
lines.forEach((l, i) => {
  if (l.includes('onClick={() => pay("qrph")}')) qrIndices.push(i);
});
if (qrIndices.length < 2) throw new Error("expected 2 qrph buttons, found " + qrIndices.length);

// Keep the one closest to the notice; drop the earlier one.
const keep = qrIndices[qrIndices.length - 1];
const drop = qrIndices[0];

// Walk back to the <button ...> and forward to </button>
let start = drop;
while (start > 0 && lines[start].trim() !== "<button") start--;
let end = drop;
while (end < lines.length && lines[end].trim() !== "</button>") end++;

// Also swallow a trailing blank line
if (lines[end + 1] === "") end++;

lines.splice(start, end - start + 1);

let s = lines.join("\n");

// Repair mojibake
s = s.replace(/\u00e2\u20ac\u00a6/g, "\u2026");
s = s.replace(/\u00e2\u20ac\u201d/g, "\u2014");
s = s.replace(/\u00e2\u20ac\u2122/g, "\u2019");

fs.writeFileSync(p, s);
console.log("removed duplicate QR button at", start + 1, "kept", keep + 1);
