import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { marked } from "marked";
import { FAMILY_LABELS, FAMILY_ORDER, site } from "./src/site.mjs";
import {
  esc,
  fmtDate,
  layout,
  logRow,
  pad,
  sectionHead,
  strip,
  url,
  workRow,
} from "./src/templates.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, "dist");
const data = JSON.parse(readFileSync(join(ROOT, "src", "data", "works.json"), "utf8"));
const works = data.works;
const stats = data.stats;

function write(rel, html) {
  const target = join(DIST, rel);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html);
}

function postDate(value) {
  if (value instanceof Date) return value;
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

const posts = readdirSync(join(ROOT, "content", "log"))
  .filter((f) => f.endsWith(".md"))
  .map((file) => {
    const raw = readFileSync(join(ROOT, "content", "log", file), "utf8");
    const { data: front, content } = matter(raw);
    return {
      slug: front.slug || basename(file, ".md"),
      title: front.title || basename(file, ".md"),
      date: postDate(front.date),
      summary: front.summary || "",
      tags: front.tags || [],
      draft: Boolean(front.draft),
      html: marked
        .parse(content)
        .replace(/<img /g, '<img loading="lazy" decoding="async" '),
    };
  })
  .filter((p) => !p.draft)
  .sort((a, b) => b.date - a.date);

const tagSlug = (tag) =>
  String(tag)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-|-$/g, "");

const tagMap = new Map();
for (const post of posts) {
  for (const tag of post.tags) {
    const key = tagSlug(tag);
    if (!key) continue;
    if (!tagMap.has(key)) tagMap.set(key, { key, label: tag, posts: [] });
    tagMap.get(key).posts.push(post);
  }
}
const tagList = [...tagMap.values()].sort(
  (a, b) => b.posts.length - a.posts.length || a.label.localeCompare(b.label),
);

const langOrder = Object.entries(stats.languages).sort((a, b) => b[1] - a[1]);
const langCode = { Python: "PY", TypeScript: "TS", JavaScript: "JS", "C#": "C#" };
const langShort = langOrder
  .map(([l]) => langCode[l] || l.slice(0, 2).toUpperCase())
  .join(" · ");
const langDetail = langOrder.map(([l, n]) => `${l} ${pad(n, 2)}`).join(" / ");
const npmCount = stats.packages;

const featured = (() => {
  const picked = site.featured
    .map((name) => works.find((w) => w.name === name))
    .filter(Boolean);
  if (picked.length >= 6) return picked.slice(0, 6);
  const rest = works.filter((w) => !picked.includes(w));
  return [...picked, ...rest].slice(0, 6);
})();

/* ------------------------------------------------------------------ home */

const hero = `<section class="hero">
  <div class="hero__geo" aria-hidden="true">
    <span class="hero__ring"></span>
    <span class="hero__ring hero__ring--sm"></span>
    <span class="hero__wedge"></span>
    <span class="hero__bar"></span>
    <span class="hero__cross"></span>
  </div>
  <div class="hero__top mono">
    <span>PORTFOLIO / INDEX</span>
    <span>PUBLIC ARTIFACTS ONLY</span>
    <span class="hero__state"><span class="dot"></span> SIGNAL ACTIVE</span>
  </div>
  <h1 class="hero__title">
    <span class="hero__line">NAVA</span>
    <span class="hero__line hero__line--outline">CLOUDY</span>
  </h1>
  <div class="hero__bottom">
    <div class="hero__intro">
      <p class="hero__lead">代理工具、插件与桥接系统。<br>公开构建，持续索引。</p>
      <div class="hero__actions">
        <a class="btn btn--solid" href="${url("/works/")}">作品索引 <span aria-hidden="true">→</span></a>
        <a class="btn" href="${site.github}" target="_blank" rel="noopener">GITHUB <span aria-hidden="true">↗</span></a>
      </div>
    </div>
    <dl class="stats mono">
      <div><dt>REPOS</dt><dd>${pad(stats.repos, 2)}</dd></div>
      <div><dt>NPM</dt><dd>${pad(npmCount, 2)}</dd></div>
      <div><dt>LANG</dt><dd>${esc(langShort)}</dd></div>
      <div><dt>STATE</dt><dd><span class="dot"></span>ACTIVE</dd></div>
    </dl>
    <div class="hero__note mono">
      <p>INDEX NO. 001</p>
      <p>SOURCE / GITHUB + NPM</p>
      <p>REV ${fmtDate(data.generatedAt, ".")}</p>
    </div>
  </div>
</section>`;

const featuredRows = featured.map((w, i) => workRow(w, i + 1)).join("");

const latest = posts.slice(0, 3);
const latestRows = latest.map((p, i) => logRow(p, i + 1)).join("");

const home = layout({
  title: "",
  active: "",
  canonical: "/",
  bodyClass: "page-home",
  content: `${hero}
  ${strip(["BUILD", "INDEX", "TRANSMIT", "REPEAT"], "strip--red")}
  <section class="sec">
    ${sectionHead("01", "作品索引", "WORKS / GITHUB + NPM", "works")}
    <div class="sec__lead">
      <p>公开产物的单一记录。GitHub 仓库与 npm 包按仓库合并，私有仓库不在其中。</p>
      <a class="link-arrow mono" href="${url("/works/")}">ALL ${pad(works.length, 2)} ENTRIES <span aria-hidden="true">→</span></a>
    </div>
    <div class="works">${featuredRows}</div>
  </section>
  <section class="sec">
    ${sectionHead("02", "记录", "LOG / NOTES", "log")}
    <div class="sec__lead">
      <p>构建笔记、技术说明与阶段性记录。</p>
      <a class="link-arrow mono" href="${url("/log/")}">ALL ENTRIES <span aria-hidden="true">→</span></a>
    </div>
    <div class="loglist">${latestRows}</div>
  </section>
  <section class="band">
    <p class="band__kicker mono">03 / IDENTITY</p>
    <p class="band__text">在代理生态里造<span class="hl">连接件</span>：插件、桥、专家团。<br>每一个产物都留在这张索引里。</p>
    <a class="link-arrow mono" href="${url("/about/")}">ABOUT / 关于 <span aria-hidden="true">→</span></a>
  </section>`,
});

/* ----------------------------------------------------------------- works */

let counter = 0;
const groups = FAMILY_ORDER.map((key) => {
  const items = works.filter((w) => w.family === key);
  if (!items.length) return "";
  const rows = items.map((w) => workRow(w, ++counter, { showPkgs: true })).join("");
  return `<section class="family" data-family-group="${key}">
    <header class="family__head">
      <h2 class="family__title"><span class="family__code mono">${key}</span>${FAMILY_LABELS[key].zh}</h2>
      <span class="family__meta mono">${FAMILY_LABELS[key].en} / ${pad(items.length, 2)}</span>
    </header>
    <div class="works">${rows}</div>
  </section>`;
}).join("");

const filterChips = [
  { key: "ALL", label: "全部", count: works.length },
  { key: "NPM", label: "含 npm", count: works.filter((w) => w.npm.length).length },
  ...FAMILY_ORDER.map((key) => ({
    key,
    label: FAMILY_LABELS[key].zh,
    count: works.filter((w) => w.family === key).length,
  })).filter((c) => c.count > 0),
]
  .map(
    (c, i) => `<button class="chip mono" type="button" data-filter="${c.key}" aria-pressed="${i === 0}">
      <span>${c.key}</span>${c.label}<span class="chip__n">${pad(c.count, 2)}</span>
    </button>`,
  )
  .join("");

const worksPage = layout({
  title: "作品索引",
  description: "GitHub 仓库与 npm 包的合并索引，按家族分组。",
  active: "WORKS",
  canonical: "/works/",
  bodyClass: "page-works",
  content: `<header class="page-head">
    <div class="page-head__meta mono"><span>SECTION 01</span><span>INDEX OF PUBLIC ARTIFACTS</span><span>REV ${fmtDate(data.generatedAt, ".")}</span></div>
    <h1 class="page-head__title">作品索引<span class="page-head__en">WORKS</span></h1>
    <p class="page-head__lead">${stats.repos} 个公开仓库，${stats.packages} 个 npm 包。两条来源合并为一条记录：有 npm 发布的仓库带上 <span class="tag tag--npm mono">NPM×n</span> 标记，包名在条目下方展开。</p>
    <p class="page-head__fine mono">PRIVATE REPOSITORIES ARE NOT LISTED. GENERATED FROM THE GITHUB API + NPM REGISTRY.</p>
  </header>
  <div class="filters" role="group" aria-label="筛选作品">${filterChips}</div>
  <div class="families">${groups}</div>`,
});

/* ------------------------------------------------------------------- log */

const logRows = posts.map((p, i) => logRow(p, i + 1)).join("");
const tagChips = tagList
  .map(
    (t) =>
      `<a class="tagchip mono" href="${url(`/log/tags/${t.key}/`)}">#${esc(t.label)}<span>${pad(t.posts.length, 2)}</span></a>`,
  )
  .join("");

const logPage = layout({
  title: "记录",
  description: "构建笔记、技术说明与阶段性记录。",
  active: "LOG",
  canonical: "/log/",
  bodyClass: "page-log",
  content: `<header class="page-head">
    <div class="page-head__meta mono"><span>SECTION 02</span><span>TRANSMISSIONS</span><span>${pad(posts.length, 2)} ENTRIES</span></div>
    <h1 class="page-head__title">记录<span class="page-head__en">LOG</span></h1>
    <p class="page-head__lead">构建笔记、技术说明与阶段性记录。按时间倒序排列。</p>
  </header>
  <section class="sec sec--flush">
    <div class="searchbar">
      <span class="searchbar__label mono">SEARCH</span>
      <input class="search" type="search" data-search-input aria-label="搜索记录" placeholder="标题 / 摘要 / 标签" autocomplete="off">
      <span class="searchbar__count mono"><span data-search-count>${pad(posts.length, 2)}</span> / ${pad(posts.length, 2)}</span>
    </div>
    <div class="loglist">${logRows || `<p class="empty mono">NO ENTRIES.</p>`}</div>
    <p class="empty mono" data-search-empty hidden>NO MATCH / 没有匹配的记录。</p>
    ${tagList.length ? `<div class="tagindex"><span class="tagindex__label mono">TAGS</span>${tagChips}</div>` : ""}
  </section>`,
});

const tagPages = tagList.map((tag) => [
  join("log", "tags", tag.key, "index.html"),
  layout({
    title: `标签：${tag.label}`,
    description: `带标签 ${tag.label} 的记录。`,
    active: "LOG",
    canonical: `/log/tags/${tag.key}/`,
    bodyClass: "page-log page-tag",
    content: `<header class="page-head">
      <div class="page-head__meta mono"><span>SECTION 02 / TAG</span><span>TAGGED ENTRIES</span><span>${pad(tag.posts.length, 2)} ENTRIES</span></div>
      <h1 class="page-head__title">#${esc(tag.label)}<span class="page-head__en">TAG</span></h1>
      <p class="page-head__lead">带此标签的记录，按时间倒序。</p>
    </header>
    <section class="sec sec--flush">
      <div class="loglist">${tag.posts.map((p, i) => logRow(p, i + 1)).join("")}</div>
      <a class="backlink mono" href="${url("/log/")}">← BACK TO LOG</a>
    </section>`,
  }),
]);

/* ------------------------------------------------------------------ post */

const postPages = [];
for (const [i, post] of posts.entries()) {
  const prev = posts[i + 1];
  const next = posts[i - 1];
  const postTags = post.tags.length
    ? `<span class="post__tags">${post.tags.map((t) => `<a href="${url(`/log/tags/${tagSlug(t)}/`)}">#${esc(t)}</a>`).join("")}</span>`
    : "";
  const nav = [
    prev ? `<a class="postnav__item" href="${url(`/log/${prev.slug}/`)}"><span class="mono">← PREV</span><strong>${esc(prev.title)}</strong></a>` : "<span></span>",
    next ? `<a class="postnav__item postnav__item--next" href="${url(`/log/${next.slug}/`)}"><span class="mono">NEXT →</span><strong>${esc(next.title)}</strong></a>` : "<span></span>",
  ].join("");

  postPages.push([
    join("log", post.slug, "index.html"),
    layout({
      title: post.title,
      description: post.summary,
      active: "LOG",
      canonical: `/log/${post.slug}/`,
      bodyClass: "page-post",
      content: `<article class="article">
      <header class="article__head">
        <div class="article__meta mono">
          <span>${fmtDate(post.date, " / ")}</span>
          <span>ENTRY NO. ${pad(posts.length - i, 3)}</span>
          ${postTags}
        </div>
        <h1 class="article__title">${esc(post.title)}</h1>
        <p class="article__summary">${esc(post.summary)}</p>
      </header>
      <div class="prose">${post.html}</div>
      <nav class="postnav" aria-label="文章导航">${nav}</nav>
      <a class="backlink mono" href="${url("/log/")}">← BACK TO LOG</a>
    </article>`,
    }),
  ]);
}

/* ----------------------------------------------------------------- about */

const about = layout({
  title: "关于",
  description: "关于 NavaCloudy 与这个索引。",
  active: "ABOUT",
  canonical: "/about/",
  bodyClass: "page-about",
  content: `<header class="page-head">
    <div class="page-head__meta mono"><span>SECTION 03</span><span>IDENTITY</span><span>NO. 001</span></div>
    <h1 class="page-head__title">关于<span class="page-head__en">ABOUT</span></h1>
  </header>
  <section class="about">
    <div class="about__statement">
      <p class="about__kicker mono">STATEMENT / 自述</p>
      <p class="about__big">我在构建代理生态里的<span class="hl">连接件</span>：插件、桥接内核、专家团。</p>
      <p class="about__body">这些产物分布在 GitHub 与 npm 上。这个站把它们收进同一张索引，按家族分组，只展示可公开核验的信息。私有仓库不在其中，也不做任何访问统计。</p>
    </div>
    <dl class="facts mono">
      <div><dt>HANDLE</dt><dd>HorizonCloudy</dd></div>
      <div><dt>ALIAS</dt><dd>NavaCloudy</dd></div>
      <div><dt>NPM SCOPE</dt><dd>@horizoncloudy</dd></div>
      <div><dt>PUBLIC REPOS</dt><dd>${pad(stats.repos, 2)}</dd></div>
      <div><dt>NPM PACKAGES</dt><dd>${pad(stats.packages, 2)}</dd></div>
      <div><dt>LANGUAGES</dt><dd>${esc(langDetail)}</dd></div>
      <div><dt>HOST</dt><dd>GitHub Pages</dd></div>
      <div><dt>STATUS</dt><dd><span class="dot"></span>BUILDING</dd></div>
    </dl>
  </section>
  <section class="colophon">
    ${sectionHead("C", "版式说明", "COLOPHON")}
    <div class="colophon__grid">
      <div>
        <p class="mono colophon__label">TYPE</p>
        <p>Archivo Variable（标题与正文）、IBM Plex Mono（标注与数据）。中文回退到系统黑体。</p>
      </div>
      <div>
        <p class="mono colophon__label">COLOR</p>
        <p>炭黑 <span class="swatch" style="--c:#0a0a0b"></span>、纸白 <span class="swatch" style="--c:#e9e4d8"></span>、信号红 <span class="swatch" style="--c:#e6402a"></span>。三色，无渐变。</p>
      </div>
      <div>
        <p class="mono colophon__label">ENGINE</p>
        <p>手写的 Node 静态生成器：Markdown 进，HTML 出。构建时合并 GitHub 与 npm 数据。无前端框架、无 Cookie、无分析脚本。</p>
      </div>
    </div>
  </section>`,
});

/* ------------------------------------------------------------------- 404 */

const notFound = layout({
  title: "404",
  description: "页面不存在。",
  canonical: "/404.html",
  bodyClass: "page-404",
  content: `<section class="err">
    <div class="err__meta mono"><span>SIGNAL LOST</span><span>HTTP 404</span><span>NO ROUTE</span></div>
    <p class="err__code">404</p>
    <p class="err__text">这个地址不在索引里。<br><span class="mono">THE REQUESTED NODE DOES NOT EXIST.</span></p>
    <a class="btn btn--solid" href="${url("/")}">返回索引 <span aria-hidden="true">→</span></a>
  </section>`,
});

/* ---------------------------------------------------------------- output */

if (existsSync(DIST)) rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

write("index.html", home);
write("works/index.html", worksPage);
write("log/index.html", logPage);
write("about/index.html", about);
write("404.html", notFound);
for (const [rel, html] of postPages) write(rel, html);
for (const [rel, html] of tagPages) write(rel, html);

cpSync(join(ROOT, "public"), DIST, { recursive: true });
cpSync(join(ROOT, "src", "styles", "global.css"), join(DIST, "assets", "style.css"));
if (existsSync(join(ROOT, "src", "scripts", "site.js"))) {
  cpSync(join(ROOT, "src", "scripts", "site.js"), join(DIST, "assets", "site.js"));
}
cpSync(join(ROOT, "src", "assets", "fonts"), join(DIST, "assets", "fonts"), { recursive: true });

const rssItems = posts
  .map(
    (p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${site.url}/log/${p.slug}/</link>
      <guid>${site.url}/log/${p.slug}/</guid>
      <pubDate>${p.date.toUTCString()}</pubDate>
      <description>${esc(p.summary)}</description>
    </item>`,
  )
  .join("\n");

write(
  "rss.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(site.title)}</title>
    <link>${site.url}/</link>
    <description>${esc(site.description)}</description>
    <language>zh-cn</language>
${rssItems}
  </channel>
</rss>
`,
);

const sitemapPaths = [
  "/",
  "/works/",
  "/log/",
  "/about/",
  ...posts.map((p) => `/log/${p.slug}/`),
  ...tagList.map((t) => `/log/tags/${t.key}/`),
];
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapPaths.map((p) => `  <url><loc>${site.url}${p}</loc></url>`).join("\n")}
</urlset>
`,
);

write(
  "robots.txt",
  `User-agent: *
Allow: /
Sitemap: ${site.url}/sitemap.xml
`,
);

console.log(`built ${posts.length} posts, ${works.length} works -> dist/`);
