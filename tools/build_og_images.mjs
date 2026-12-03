// Builds one 1200x630 share image per skill page and Case File into public/og/ (WhatsApp, Messenger, Slack previews).
// Text comes from the pages' own og:title / og:description, so run it after tools/build_skill_pages.mjs.
// Needs Playwright: `node tools/build_og_images.mjs` (or PLAYWRIGHT_MODULE=<file URL of playwright/index.mjs>).
// Existing files are kept: a page whose text is unchanged keeps its image (the file name is the page key plus a hash of the text).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = path.join(root, "public");
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
// Embedded as base64: a page set with setContent has no file access.
const fontUrl = "data:font/woff2;base64," + fs.readFileSync(path.join(pub, "fonts", "plus-jakarta-sans-latin.woff2")).toString("base64");

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const meta = (html, prop) => { const m = html.match(new RegExp(`<meta property="${prop}" content="([^"]*)"`)); return m ? decode(m[1]) : ""; };

const jobs = [];
for (const [dir, label, prefix] of [["skills", "Agent skill", "skills-"], ["case-files", "Case File", "case-"]]) {
  for (const d of fs.readdirSync(path.join(pub, dir), { withFileTypes: true })) {
    const file = path.join(pub, dir, d.name, "index.html");
    if (!d.isDirectory() || !fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, "utf8");
    let title = meta(html, "og:title").replace(/\s*\|\s*Jakob Christensen$/, "");
    let sub = meta(html, "og:description");
    if (dir === "skills") { title = "/" + d.name; sub = sub.replace(/\s*A free skill for coding agents by Jakob Christensen\.?$/, ""); }
    jobs.push({ key: prefix + d.name, file, label, title, sub });
  }
}

const card = (j) => `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: PJS; src: url("${fontUrl}"); font-weight: 200 800; }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; background: #121110; color: #f0eeec; font-family: PJS, system-ui, sans-serif; }
.frame { position: absolute; inset: 26px; border: 1px solid #2a2724; border-radius: 28px; padding: 70px 84px; display: flex; flex-direction: column;
  background: radial-gradient(ellipse 900px 380px at 50% -90px, rgba(194,157,99,.16), transparent 70%), #121110; }
.label { color: #daae46; font-size: 26px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; }
h1 { margin-top: 36px; font-size: ${j.title.length > 38 ? 62 : j.title.length > 22 ? 78 : 104}px; font-weight: 700; letter-spacing: -.025em; line-height: 1.08; overflow-wrap: anywhere; }
.sub { margin-top: 28px; color: #a29d98; font-size: 36px; font-weight: 400; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.site { margin-top: auto; color: #daae46; font-size: 28px; font-weight: 500; }
</style><div class="frame"><div class="label">${j.label}</div><h1></h1><div class="sub"></div><div class="site">jakobchristensen.com</div></div>
<script>document.querySelector("h1").textContent = ${JSON.stringify(j.title)}; document.querySelector(".sub").textContent = ${JSON.stringify(j.sub)};</script>`;

fs.mkdirSync(path.join(pub, "og"), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const manifest = {};
for (const j of jobs) {
  const hash = crypto.createHash("sha1").update("v2" + j.label + j.title + j.sub).digest("hex").slice(0, 8);
  const name = `${j.key}-${hash}.png`;
  manifest[j.key] = name;
  const out = path.join(pub, "og", name);
  if (fs.existsSync(out)) continue;
  await page.setContent(card(j));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out });
  console.log("wrote", name, fs.statSync(out).size, "bytes");
}
await browser.close();
fs.writeFileSync(path.join(pub, "og", "manifest.json"), JSON.stringify(manifest, null, 1) + "\n");
console.log(jobs.length, "pages,", Object.keys(manifest).length, "images in og/manifest.json");
