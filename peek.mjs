import fs from "node:fs";

const s = fs.readFileSync("components/SupportChat.tsx", "utf8");
const lines = s.split("\n");
for (let i = 175; i < 232; i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}
