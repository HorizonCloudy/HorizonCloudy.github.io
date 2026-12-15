# HorizonCloudy.github.io

个人索引站：作品、记录、关于。线上地址 <https://horizoncloudy.github.io>。

## 设计

- 构成主义骨架：粗重的字、斜切红色块、严格网格、编号与分隔线。
- 仪表化科幻细节：等宽标注、修订日期、坐标式元信息。
- 三色：炭黑 `#0a0a0b`、纸白 `#e9e4d8`、信号红 `#e6402a`。无渐变、无玻璃、无装饰插画。
- 双主题：深色（默认）与纸白浅色，切换结果存在 `localStorage`。
- 字体：Archivo Variable（标题/正文）+ IBM Plex Mono（数据/标注），自托管 woff2。

## 架构

手写的 Node 静态生成器，无前端框架。

```
build.mjs              页面生成（home / works / log / post / tag / about / 404 / rss / sitemap）
src/site.mjs           站点常量与导航
src/templates.mjs      HTML 模板与转义
src/styles/global.css  全部样式（双主题变量）
src/scripts/site.js    主题切换、作品筛选、记录搜索
scripts/fetch-works.mjs 合并 GitHub 仓库与 npm 包 -> src/data/works.json
content/log/*.md       文章（frontmatter: title / date / summary / tags / draft）
```

作品索引在构建时生成：GitHub 公开仓库 + npm 包按 `repository` 字段合并，私有仓库不进入索引；fork 出来的仓库与站点自身仓库也不计入。`src/data/works.json` 是提交在仓库里的快照，CI 每次构建都会刷新。

标签页由文章 frontmatter 的 `tags` 自动生成。记录页支持标题/摘要/标签的前端静态搜索（`/` 聚焦），不依赖任何服务端或第三方脚本。

## 命令

```bash
npm install
npm run data     # 刷新作品数据（需要已登录的 gh CLI 或 GITHUB_TOKEN）
npm run build    # 生成 dist/
npm run preview  # 构建并启动本地预览 http://127.0.0.1:4173
npm run check    # 链接 + 筛选 + 搜索 + 标签 + 主题 + 移动端溢出自检（需先启动预览）
npm run a11y     # axe 可访问性审计，深浅两套主题（需先启动预览）
npm run shots    # 设计复查截图（需本机 Chromium）
npm run og       # 重新生成社交分享图 public/og.png
```

## 内容

在 `content/log/` 新建 Markdown 文件即可：

```md
---
title: "标题"
date: 2026-12-15
summary: "一句话摘要。"
tags: ["meta"]
---

正文。
```

## 部署

GitHub Actions（`.github/workflows/deploy.yml`）→ GitHub Pages。

仓库保持公开：GitHub Pages 在私有仓库上需要 GitHub Pro/Team/Enterprise，当前账户是 Free 套餐。

无 Cookie、无分析脚本、无第三方运行时依赖。
