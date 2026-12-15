export const site = {
  name: "NavaCloudy",
  wordmark: "NAVACLOUDY",
  tagline: "SIGNAL / STRUCTURE",
  title: "NavaCloudy · 信号与结构",
  description:
    "代理工具、插件与桥接系统的个人索引。GitHub 作品与 npm 包在此合并，附带构建笔记。",
  lang: "zh-CN",
  url: process.env.SITE_URL || "https://horizoncloudy.github.io",
  base: process.env.BASE_URL || "/",
  github: "https://github.com/HorizonCloudy",
  npm: "https://www.npmjs.com/~horizoncloudy",
  rss: "/rss.xml",
  year: new Date().getFullYear(),
  // Curated order for the home page. Missing names are skipped.
  featured: [
    "cortico-bridge-fleet",
    "plugin-forge",
    "coopanion-forge",
    "workflow-forge",
    "cortico-world-project-hub",
    "taste-kit",
  ],
  nav: [
    { href: "/works/", label: "作品", en: "WORKS", n: "01" },
    { href: "/log/", label: "记录", en: "LOG", n: "02" },
    { href: "/about/", label: "关于", en: "ABOUT", n: "03" },
  ],
};

export const FAMILY_ORDER = ["BRIDGE", "CORTICO", "NEKO", "FORGE", "OTHER"];

export const FAMILY_LABELS = {
  BRIDGE: { zh: "桥接系统", en: "BRIDGE SYSTEMS" },
  CORTICO: { zh: "Cortico World", en: "CORTICO WORLDS" },
  NEKO: { zh: "N.E.K.O. 插件", en: "NEKO PLUGINS" },
  FORGE: { zh: "专家团与套件", en: "FORGES & SUITES" },
  OTHER: { zh: "其他产物", en: "OTHER ARTIFACTS" },
};
