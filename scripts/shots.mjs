// Local design-review screenshots. Requires a Chromium install and playwright-core.
import { chromium } from "playwright-core";

const EXE =
  process.env.CHROME_PATH ||
  "C:\\Users\\54301\\AppData\\Local\\ms-playwright\\chromium-1252\\chrome-win64\\chrome.exe";
const BASE = process.env.BASE || "http://127.0.0.1:4173";

const cases = [
  { name: "home", path: "/", w: 1440, h: 900 },
  { name: "home-lower", path: "/", w: 1440, h: 1200, scroll: 900 },
  { name: "works", path: "/works/", w: 1440, h: 1400 },
  { name: "works-npm", path: "/works/", w: 1440, h: 1000, scroll: 700 },
  { name: "log", path: "/log/", w: 1440, h: 900 },
  { name: "post", path: "/log/2026-12-15-open/", w: 1440, h: 1400 },
  { name: "about", path: "/about/", w: 1440, h: 1400 },
  { name: "404", path: "/404.html", w: 1440, h: 900 },
  { name: "mobile-home", path: "/", w: 390, h: 844 },
  { name: "mobile-works", path: "/works/", w: 390, h: 844 },
  { name: "mobile-post", path: "/log/2026-12-15-open/", w: 390, h: 844 },
];

const browser = await chromium.launch({ executablePath: EXE });
for (const c of cases) {
  const page = await browser.newPage({ viewport: { width: c.w, height: c.h } });
  await page.goto(BASE + c.path, { waitUntil: "networkidle" });
  if (c.scroll) {
    await page.evaluate((y) => window.scrollTo(0, y), c.scroll);
    await page.waitForTimeout(150);
  }
  await page.screenshot({ path: `shots/${c.name}.png` });
  await page.close();
  console.log(`shot ${c.name}`);
}
await browser.close();
