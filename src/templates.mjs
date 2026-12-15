import { site } from "./site.mjs";

export function esc(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function url(path = "/") {
  const base = site.base.endsWith("/") ? site.base.slice(0, -1) : site.base;
  if (path === "/") return `${base}/`;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function abs(path = "/") {
  return `${site.url.replace(/\/$/, "")}${url(path)}`;
}

export function fmtDate(value, sep = ".") {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return [y, m, day].join(sep);
}

export function pad(n, len = 3) {
  return String(n).padStart(len, "0");
}

function masthead(active = "") {
  const links = site.nav
    .map(
      (item) => `<a class="nav__link${active === item.en ? " is-active" : ""}" href="${url(item.href)}">
        <span class="nav__n">${item.n}</span><span>${item.label}</span><span class="nav__en">${item.en}</span>
      </a>`,
    )
    .join("");
  return `<header class="mast">
    <a class="mast__mark" href="${url("/")}"><span class="mast__cube" aria-hidden="true"></span>${site.wordmark}<span class="mast__slash">/</span></a>
    <span class="mast__meta">PERSONAL INDEX · 个人索引</span>
    <nav class="nav" aria-label="主导航">${links}</nav>
    <button class="theme" type="button" data-theme-toggle aria-label="切换到浅色模式" aria-pressed="false">
      <span class="theme__split" aria-hidden="true"></span>
    </button>
  </header>`;
}

export function strip(words = ["BUILD", "INDEX", "TRANSMIT", "REPEAT"], cls = "") {
  const chunk = words.map((w) => `<span>${w}</span><span class="strip__sep">·</span>`).join("");
  const run = `<div class="strip__run" aria-hidden="true">${chunk.repeat(6)}</div>`;
  return `<div class="strip ${cls}">${run}</div>`;
}

function footer() {
  return `<footer class="foot">
    ${strip(["NO TRACKING", "STATIC OUTPUT", "HAND-ROLLED", "GITHUB PAGES"], "strip--ink")}
    <div class="foot__main">
      <div class="foot__brand">
        <p class="foot__kicker mono">END OF INDEX / 索引结束</p>
        <p class="foot__name">NAVA<br><span>CLOUDY</span></p>
      </div>
      <div class="foot__col">
        <p class="foot__label mono">CHANNELS</p>
        <a href="${site.github}" target="_blank" rel="noopener">GitHub <span>↗</span></a>
        <a href="${site.npm}" target="_blank" rel="noopener">npm <span>↗</span></a>
        <a href="${url("/rss.xml")}">RSS <span>↗</span></a>
      </div>
      <div class="foot__col">
        <p class="foot__label mono">INDEX</p>
        <a href="${url("/works/")}">作品</a>
        <a href="${url("/log/")}">记录</a>
        <a href="${url("/about/")}">关于</a>
      </div>
    </div>
    <div class="foot__bottom mono">
      <span>© ${site.year} NAVACLOUDY</span>
      <span>${site.tagline}</span>
      <span>STATIC / NO COOKIES / NO ANALYTICS</span>
    </div>
  </footer>`;
}

export function layout({
  title,
  description = site.description,
  active = "",
  bodyClass = "",
  canonical = "/",
  content,
}) {
  const fullTitle = title ? `${title} · ${site.name}` : site.title;
  return `<!doctype html>
<html lang="${site.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(description)}">
  <script>try{if(localStorage.getItem("nc-theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}</script>
  <link rel="canonical" href="${abs(canonical)}">
  <link rel="alternate" type="application/rss+xml" title="${esc(site.name)} RSS" href="${url("/rss.xml")}">
  <link rel="icon" href="${url("/favicon.svg")}" type="image/svg+xml">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(fullTitle)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${abs(canonical)}">
  <meta property="og:site_name" content="${site.name}">
  <meta property="og:image" content="${abs("/og.png")}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${abs("/og.png")}">
  <meta name="theme-color" content="#0a0a0b">
  <link rel="stylesheet" href="${url("/assets/style.css")}">
</head>
<body class="${bodyClass}">
  <a class="skip" href="#main">跳到正文</a>
  ${masthead(active)}
  <main id="main">${content}</main>
  ${footer()}
  <script src="${url("/assets/site.js")}" defer></script>
</body>
</html>`;
}

export function sectionHead(num, title, meta = "", id = "") {
  return `<header class="sec-head"${id ? ` id="${id}"` : ""}>
    <span class="sec-head__num mono">${num}</span>
    <h2 class="sec-head__title">${title}</h2>
    <span class="sec-head__meta mono">${meta}</span>
  </header>`;
}

export function npmTag(count) {
  return count > 0 ? `<span class="tag tag--npm mono">NPM×${count}</span>` : "";
}

export function workRow(work, index, { showPkgs = false } = {}) {
  const lang = work.kind === "npm" ? "NPM" : work.language || "TEXT";
  const stars = work.stars > 0 ? ` · ★${work.stars}` : "";
  const pkgs = showPkgs && work.npm.length
    ? `<span class="work__pkgs">${work.npm
        .map(
          (p) => `<a class="pkg mono" href="${p.url}" target="_blank" rel="noopener">${esc(p.name)}<span>${esc(p.version)}</span></a>`,
        )
        .join("")}</span>`
    : "";
  return `<div class="work${showPkgs ? " work--index" : ""}" data-family="${work.family}" data-npm="${work.npm.length}">
    <span class="work__idx mono">${pad(index)}</span>
    <a class="work__name" href="${work.url}" target="_blank" rel="noopener">${esc(work.name)}${npmTag(work.npm.length)}</a>
    <span class="work__desc">${esc(work.description || "未填描述。")}${pkgs}</span>
    <span class="work__tags mono">${esc(lang)}${stars}</span>
    <a class="work__arrow" href="${work.url}" target="_blank" rel="noopener" aria-label="打开 ${esc(work.name)}">↗</a>
  </div>`;
}

export function logRow(post, index) {
  const search = [post.title, post.summary, ...(post.tags || [])].join(" ").toLowerCase();
  return `<a class="logrow" href="${url(`/log/${post.slug}/`)}" data-search="${esc(search)}">
    <span class="logrow__idx mono">${pad(index, 2)}</span>
    <span class="logrow__date mono">${fmtDate(post.date)}</span>
    <span class="logrow__title">${esc(post.title)}</span>
    <span class="logrow__sum">${esc(post.summary || "")}</span>
    <span class="logrow__arrow" aria-hidden="true">→</span>
  </a>`;
}
