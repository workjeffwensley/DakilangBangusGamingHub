const fs = require("fs");
const p = "lib/site.ts";
let s = fs.readFileSync(p, "utf8");
s = s.replace(/\u00e2\u20ac\u201d/g, "\u2014").replace(/\u00e2\u20ac\u00a6/g, "\u2026");
s = s.replace(
  " */\n/**\n * Payment feature flags.",
  " */\n\n/**\n * Payment feature flags."
);
fs.writeFileSync(p, s);
console.log("ok");
