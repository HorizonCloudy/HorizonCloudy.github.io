// Post-build checks: internal links resolve, filters behave, RSS/sitemap exist.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { chromium } from "playwright-core";

const DIST = "dist";
const EXE =
  process.env.CHROME_PATH ||
  "C:\\Users\\54301\\AppData\\Local\\ms-playwright\\chromium-1252\\chrome-win64\\chrome.exe";
const BASE = process.env.BASE || "http://127.0.0.1:4173";

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

let failures = 0;
const files = walk(DIST);
const htmlFiles = files.filter((f) => extname(f) === ".html");

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const ref of refs) {
    if (/^(https?:|mailto:|#|data:)/.test(ref)) continue;
    const clean = ref.split(/[?#]/)[0];
    if (!clean.startsWith("/")) continue;
    let target = join(DIST, clean);
    if (clean.endsWith("/") || !extname(clean)) {
      target = join(target, "index.html");
    }
    if (!existsSync(target)) {
      failures++;
      console.error(`BROKEN ${file} -> ${ref}`);
    }
  }
}
console.log(`link check: ${htmlFiles.length} pages, ${failures} broken`);

for (const f of ["rss.xml", "sitemap.xml", "robots.txt"]) {
  if (!existsSync(join(DIST, f))) {
    failures++;
    console.error(`MISSING ${f}`);
  }
}

const browser = await chromium.launch({ executablePath: EXE });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(`${BASE}/works/`, { waitUntil: "networkidle" });

const visible = () => page.locator(".work:visible").count();
const check = async (filter, expected, label) => {
  await page.click(`[data-filter="${filter}"]`);
  await page.waitForTimeout(60);
  const n = await visible();
  const ok = n === expected;
  if (!ok) failures++;
  console.log(`${ok ? "ok" : "FAIL"} filter ${label}: ${n} visible (expected ${expected})`);
};

console.log(`ok default: ${await visible()} visible`);
await check("NPM", 2, "NPM");
await check("BRIDGE", 4, "BRIDGE");
await check("CORTICO", 12, "CORTICO");
await check("ALL", 51, "ALL");

await page.goto(`${BASE}/log/2026-12-15-open/`, { waitUntil: "networkidle" });
const title = await page.locator(".article__title").textContent();
console.log(`post page title: ${title?.trim()}`);

await browser.close();
console.log(failures ? `FAILED with ${failures} issue(s)` : "ALL CHECKS PASSED");
process.exit(failures ? 1 : 0);
