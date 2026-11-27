import fs from "node:fs";

const p = "components/Calculator.tsx";
let lines = fs.readFileSync(p, "utf8").split(/\r?\n/);

// Find the block we inserted (starts with the GCash comment).
const gcStart = lines.findIndex((l) => l.includes("GCash stays disabled until the PayMongo checkout is live"));
if (gcStart === -1) throw new Error("inserted block not found");

// Restore the section comment + wrapper div that were consumed, de-indented.
lines[gcStart - 1] = "    {/* Pay buttons */}";
lines[gcStart] = "    <div className=\"mt-3 space-y-2\">";

// De-indent the inserted block from 12 spaces to 6.
for (let i = gcStart + 1; i < gcStart + 65; i++) {
  if (lines[i].startsWith("            ")) lines[i] = "      " + lines[i].slice(12);
}

// Remove the duplicated QR button that follows our inserted block.
const dupIdx = lines.findIndex(
  (l, i) => i > gcStart + 55 && l.trim() === "<button" && lines[i + 1]?.includes('type="button"') && lines[i + 2]?.includes('pay("qrph")'),
);
if (dupIdx !== -1) {
  // Block runs from dupIdx through its closing </button>
  let end = dupIdx;
  for (let j = dupIdx; j < dupIdx + 12; j++) {
    if (lines[j].trim() === "</button>") {
      end = j;
      break;
    }
  }
  lines.splice(dupIdx, end - dupIdx + 1);
}

let s = lines.join("\n");
s = s.split("\u00e2\u20ac\u201d").join("\u2014");
s = s.split("\u00e2\u20ac\u00a6").join("\u2026");
s = s.split("\u00e2\u20ac\u2122").join("\u2019");
fs.writeFileSync(p, s);
console.log("repaired");
