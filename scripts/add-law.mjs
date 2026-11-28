import fs from "node:fs";

const p = "components/Calculator.tsx";
let c = fs.readFileSync(p, "utf8");
const before = c;

const anchor = [
  "          <strong className=\"text-white/65\">Data Privacy.</strong> Your TikTok",
  "          username and photo are used only to verify your order and, if you",
  "          chose Show Identity, to display it in Recent Clients after payment.",
  "          We never sell or share your data, and you may ask us to remove your",
  "          identity at any time by messaging @dakilangbangus on TikTok.",
  "        </span>",
  "      </p>",
].join("\n");

const withLaw = [
  "          <strong className=\"text-white/65\">Data Privacy.</strong> Your TikTok",
  "          username and photo are used only to verify your order and, if you",
  "          chose Show Identity, to display it in Recent Clients after payment.",
  "          We never sell or share your data, and you may ask us to remove your",
  "          identity at any time by messaging @dakilangbangus on TikTok.",
  "",
  "          {/* Legal basis, cited beneath the plain-language notice */}",
  "          <span className=\"mt-1.5 block border-t border-white/10 pt-1.5 text-[9px] font-medium leading-snug text-white/30\">",
  "            This notice is issued under Republic Act No. 10173, the",
  "            <em className=\"not-italic text-white/40\">Data Privacy Act of 2012</em>.",
  "            We process your personal information on the basis of your consent",
  "            (Sec. 12[a]) and only for the purpose stated above, in line with your",
  "            rights as a data subject under Sec. 16. Concerns may be raised with",
  "            the National Privacy Commission (privacy.gov.ph).",
  "          </span>",
  "        </span>",
  "      </p>",
].join("\n");

if (!c.includes(anchor)) throw new Error("privacy block not found");
c = c.replace(anchor, withLaw);

fs.writeFileSync(p, c);
console.log("changed:", before !== c);
console.log("mojibake:", (c.match(/\u00e2/g) || []).length);
