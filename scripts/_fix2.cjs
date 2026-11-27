const fs = require("fs");
const p = "components/Calculator.tsx";
let s = fs.readFileSync(p, "utf8");

// 1. title attribute must be a single JSX expression on one line
s = s.replace(
  "        title=\n          PAYMENTS.gcash\n            ? undefined\n            : \"GCash checkout is coming soon \u00e2\u20ac\u201d please pay with QR Code for now.\"",
  "        title={PAYMENTS.gcash ? undefined : \"GCash checkout is coming soon - please pay with QR Code for now.\"}"
);

// 2. Repair mangled UTF-8 (mojibake) from the earlier here-string write
s = s.split("\u00e2\u20ac\u201d").join("\u2014");   // em dash
s = s.split("\u00e2\u20ac\u00a6").join("\u2026");   // ellipsis
s = s.split("\u00e2\u20ac\u2122").join("\u2019");   // right single quote

fs.writeFileSync(p, s);
console.log("fixed");
