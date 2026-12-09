import fs from "node:fs";

const f = "components/Footer.tsx";
let s = fs.readFileSync(f, "utf8");

const a = '{SITE.services.join(" \u00b7 ")}';
const b = '{SITE.services.map((service) => service.label).join(" \u00b7 ")}';

if (!s.includes(a)) throw new Error("needle missing");
s = s.replace(a, b);
fs.writeFileSync(f, s, "utf8");

const line = fs.readFileSync(f, "utf8").split("\n").find((l) => l.includes("SITE.services"));
console.log(line);
