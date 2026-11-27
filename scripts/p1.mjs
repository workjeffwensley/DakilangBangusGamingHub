import fs from "node:fs";
import path from "node:path";

const p = "components/TikTokAvatar.tsx";
let s = fs.readFileSync(p, "utf8");
const before = s;

// 1. Prefer the bundled HD photo; use the live proxy as the fallback.
s = s.replace(
  "    // Show the live photo immediately from the cached proxy path\u2026\n    setSrc(avatarPathFor(typed));",
  [
    "    // Prefer the bundled HD copy (public/images/tiktok-avatar.jpg) for the",
    "    // hub's own account; otherwise stream the live photo through the proxy.",
    "    setSrc(localPhotoFor(typed) ?? avatarPathFor(typed));",
  ].join("\n"),
);

// 2. If the local file is missing, drop to the proxy instead of a blank circle.
s = s.replace(
  "          onError={() => setSrc(null)}",
  "          onError={() =>\n            setSrc((cur) =>\n              cur === localPhotoFor(typed) ? avatarPathFor(typed) : null,\n            )\n          }",
);

// 3. Helper
s = s.replace(
  "type State = {",
  [
    "/** The hub's own account has a bundled 768px photo for maximum sharpness. */",
    "const OWN_HANDLE = \"dakilangbangus\";",
    "function localPhotoFor(handle: string): string | null {",
    "  return handle.toLowerCase() === OWN_HANDLE",
    "    ? \"/images/tiktok-avatar.jpg\"",
    "    : null;",
    "}",
    "",
    "type State = {",
  ].join("\n"),
);

fs.writeFileSync(p, s);
console.log("changed:", before !== s);
