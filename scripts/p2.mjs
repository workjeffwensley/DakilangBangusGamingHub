import fs from "node:fs";

const p = "components/TikTokAvatar.tsx";
let s = fs.readFileSync(p, "utf8");
const before = s;

// Don't let the proxy response clobber the bundled HD photo.
s = s.replace(
  "        if (data.avatarUrl) setSrc(data.avatarUrl);",
  "        // Only adopt the live proxy when there is no bundled HD photo.\n        if (data.avatarUrl && !localPhotoFor(real)) setSrc(data.avatarUrl);",
);

fs.writeFileSync(p, s);
console.log("changed:", before !== s);
