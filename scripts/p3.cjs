const fs = require("fs");

// ── 1. Calculator: live TikTok preview under the username field ────────────
let c = fs.readFileSync("components/Calculator.tsx", "utf8");
const cBefore = c;

c = c.replace(
  'import { SITE } from "@/lib/site";',
  'import { SITE } from "@/lib/site";\nimport TikTokAvatar from "./TikTokAvatar";',
);

const usernameAnchor = `            <input
              id="ttUser"
              type="text"
              value={tiktokUsername}
              onChange={(e) => setTiktokUsername(e.target.value)}
              placeholder="@yourusername"
              className="field mt-1"
            />
          </div>`;

const withPreview = `            <input
              id="ttUser"
              type="text"
              value={tiktokUsername}
              onChange={(e) => setTiktokUsername(e.target.value)}
              placeholder="@yourusername"
              className="field mt-1"
            />
          </div>

          {/* Live TikTok profile preview — the photo comes from TikTok itself */}
          <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.06] p-2.5">
            <TikTokAvatar username={tiktokUsername} size={52} />
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/40">
                TikTok Profile Preview
              </p>
              <p className="truncate font-display text-sm font-extrabold text-white">
                {tiktokUsername.trim()
                  ? `@${ tiktokUsername.trim().replace(/^@+/, "") } `
                  : "Type your username"}
              </p>
              <p className="text-[10px] font-semibold text-xmas-green-light/80">
                Shown in Recent Clients only after payment is confirmed
              </p>
            </div>
          </div>`;

if (!c.includes(usernameAnchor)) throw new Error("username field anchor missing");
c = c.replace(usernameAnchor, withPreview);

fs.writeFileSync("components/Calculator.tsx", c);
console.log("calculator changed:", cBefore !== c);
