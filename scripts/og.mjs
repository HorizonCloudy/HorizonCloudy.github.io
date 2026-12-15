// Render the 1200x630 social card from the same visual system.
import { chromium } from "playwright-core";

const EXE =
  process.env.CHROME_PATH ||
  "C:\\Users\\54301\\AppData\\Local\\ms-playwright\\chromium-1252\\chrome-win64\\chrome.exe";
const FONTS = process.env.FONTS || "http://127.0.0.1:4173/assets/fonts";

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
@font-face{font-family:"Archivo";src:url("${FONTS}/archivo-latin-wght-normal.woff2") format("woff2-variations");font-weight:100 900}
@font-face{font-family:"Plex";src:url("${FONTS}/ibm-plex-mono-latin-400-normal.woff2") format("woff2");font-weight:400}
@font-face{font-family:"Plex";src:url("${FONTS}/ibm-plex-mono-latin-500-normal.woff2") format("woff2");font-weight:500}
*{box-sizing:border-box;margin:0}
html,body{width:1200px;height:630px;background:#0a0a0b;color:#e9e4d8;overflow:hidden}
.wrap{position:relative;width:1200px;height:630px;padding:44px 56px;display:flex;flex-direction:column;font-family:"Archivo","Microsoft YaHei",sans-serif}
.grid{position:absolute;inset:0;background-image:linear-gradient(to right,rgba(233,228,216,.14) 1px,transparent 1px),linear-gradient(to bottom,rgba(233,228,216,.14) 1px,transparent 1px);background-size:80px 80px;opacity:.5}
.wedge{position:absolute;top:-15%;right:16%;width:150px;height:130%;background:#e6402a;transform:rotate(26deg)}
.ring{position:absolute;top:-90px;right:-110px;width:520px;height:520px;border:1px solid rgba(233,228,216,.3);border-radius:50%}
.ring2{position:absolute;top:20px;right:-40px;width:300px;height:300px;border:1px solid rgba(230,64,42,.6);border-radius:50%}
.cross{position:absolute;top:120px;right:120px;width:18px;height:18px;background:linear-gradient(#e9e4d8,#e9e4d8) center/1px 100% no-repeat,linear-gradient(#e9e4d8,#e9e4d8) center/100% 1px no-repeat}
header{position:relative;z-index:2;display:flex;justify-content:space-between;font-family:"Plex",monospace;font-size:12px;letter-spacing:.2em;color:#99958a;text-transform:uppercase}
header b{color:#e9e4d8;font-weight:500}
h1{position:relative;z-index:2;margin-top:74px;font-size:210px;line-height:.78;letter-spacing:-.05em;font-weight:800;text-transform:uppercase}
h1 span{display:block;margin-left:60px;color:transparent;-webkit-text-stroke:2px #e9e4d8}
footer{position:relative;z-index:2;margin-top:auto;display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid rgba(233,228,216,.3);padding-top:18px;font-family:"Plex",monospace;font-size:12px;letter-spacing:.16em;text-transform:uppercase}
footer .red{color:#e6402a}
footer .big{font-family:"Archivo",sans-serif;font-size:26px;letter-spacing:-.02em;text-transform:none}
</style></head><body>
<div class="wrap">
  <div class="grid"></div><div class="wedge"></div><div class="ring"></div><div class="ring2"></div><div class="cross"></div>
  <header><span><b>NAVACLOUDY</b> / SIGNAL-STRUCTURE</span><span>PERSONAL INDEX</span></header>
  <h1>NAVA<span>CLOUDY</span></h1>
  <footer><span class="red">GITHUB + NPM → ONE INDEX</span><span class="big">代理工具 · 插件 · 桥接系统</span><span>51 REPOS / 07 PACKAGES</span></footer>
</div>
</body></html>`;

const browser = await chromium.launch({ executablePath: EXE });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/og.png" });
await browser.close();
console.log("public/og.png written");
