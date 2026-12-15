// Accessibility audit with axe-core across pages and both themes.
import { chromium } from "playwright-core";
import axe from "axe-core";

const EXE =
  process.env.CHROME_PATH ||
  "C:\\Users\\54301\\AppData\\Local\\ms-playwright\\chromium-1252\\chrome-win64\\chrome.exe";
const BASE = process.env.BASE || "http://127.0.0.1:4173";
const paths = [
  "/",
  "/works/",
  "/log/",
  "/log/2026-12-15-open/",
  "/log/tags/bridge/",
  "/about/",
  "/404.html",
];

const browser = await chromium.launch({ executablePath: EXE });
let total = 0;

for (const theme of ["dark", "light"]) {
  for (const path of paths) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    if (theme === "light") {
      await page.click("[data-theme-toggle]");
      await page.waitForTimeout(100);
    }
    await page.addScriptTag({ content: axe.source });
    const results = await page.evaluate(async () => {
      const r = await window.axe.run(document, {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
        },
      });
      return r.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: v.nodes.map((n) => n.target.join(" ")).slice(0, 6),
      }));
    });
    if (results.length) {
      console.log(`\n[${theme}] ${path}`);
      for (const v of results) {
        total += v.nodes.length;
        console.log(`  ${v.impact} ${v.id}: ${v.help}`);
        for (const n of v.nodes) console.log(`    - ${n}`);
      }
    } else {
      console.log(`ok [${theme}] ${path}`);
    }
    await page.close();
  }
}

await browser.close();
console.log(total ? `\n${total} node(s) with issues` : "\nNO ACCESSIBILITY VIOLATIONS");
process.exit(total ? 1 : 0);
