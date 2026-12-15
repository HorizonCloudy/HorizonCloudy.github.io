// Post-build checks: internal links resolve, filters behave, RSS/sitemap exist.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { chromium } from "playwright-core";

const DIST = "dist";
const worksData = JSON.parse(readFileSync("src/data/works.json", "utf8"));
const works = worksData.works;
const familyCount = (family) => works.filter((w) => w.family === family).length;
const npmCount = works.filter((w) => w.npm.length).length;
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
await check("NPM", npmCount, "NPM");
await check("BRIDGE", familyCount("BRIDGE"), "BRIDGE");
await check("CORTICO", familyCount("CORTICO"), "CORTICO");
await check("ALL", works.length, "ALL");

await page.goto(`${BASE}/log/2026-12-15-open/`, { waitUntil: "networkidle" });
const title = await page.locator(".article__title").textContent();
console.log(`post page title: ${title?.trim()}`);

// static search on the log index
await page.goto(`${BASE}/log/`, { waitUntil: "networkidle" });
const visibleLogs = () => page.locator(".logrow:visible").count();
const totalLogs = await visibleLogs();
const checkSearch = async (q, expected, label) => {
  await page.fill("[data-search-input]", q);
  await page.waitForTimeout(60);
  const n = await visibleLogs();
  const ok = n === expected;
  if (!ok) failures++;
  console.log(`${ok ? "ok" : "FAIL"} search ${label}: ${n} visible (expected ${expected})`);
};
await checkSearch("bridge", 1, '"bridge"');
await checkSearch("zzz", 0, '"zzz"');
const emptyShown = await page.locator("[data-search-empty]").isVisible();
if (!emptyShown) {
  failures++;
  console.error("FAIL empty state not visible");
}
await checkSearch("", totalLogs, "cleared");

// tag archive
await page.goto(`${BASE}/log/tags/bridge/`, { waitUntil: "networkidle" });
const tagRows = await page.locator(".logrow").count();
if (tagRows !== 1) {
  failures++;
  console.error(`FAIL tag page rows: ${tagRows}`);
} else {
  console.log("ok tag page: 1 row");
}

// theme toggle and persistence
await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
await page.click("[data-theme-toggle]");
const light = await page.evaluate(() => document.documentElement.dataset.theme);
await page.reload({ waitUntil: "networkidle" });
const persisted = await page.evaluate(() => document.documentElement.dataset.theme);
if (light !== "light" || persisted !== "light") {
  failures++;
  console.error(`FAIL theme toggle/persistence: ${light} / ${persisted}`);
} else {
  console.log("ok theme toggle + persistence");
}
await page.click("[data-theme-toggle]");

// mobile: no horizontal overflow with the theme control in the masthead
const mobile = await browser.newPage({ viewport: { width: 360, height: 800 } });
for (const path of ["/", "/works/", "/log/", "/log/2026-12-15-open/", "/about/"]) {
  await mobile.goto(BASE + path, { waitUntil: "networkidle" });
  const overflow = await mobile.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  if (overflow > 0) {
    failures++;
    console.error(`FAIL horizontal overflow ${path}: ${overflow}px`);
  } else {
    console.log(`ok no overflow ${path}`);
  }
}
await mobile.close();

await browser.close();
console.log(failures ? `FAILED with ${failures} issue(s)` : "ALL CHECKS PASSED");
process.exit(failures ? 1 : 0);
