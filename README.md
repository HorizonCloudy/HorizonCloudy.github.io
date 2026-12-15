# HorizonCloudy.github.io

个人索引站：作品、记录、关于。线上地址 <https://horizoncloudy.github.io>。

## 设计

- 构成主义骨架：粗重的字、斜切红色块、严格网格、编号与分隔线。
- 仪表化科幻细节：等宽标注、修订日期、坐标式元信息。
- 三色：炭黑 `#0a0a0b`、纸白 `#e9e4d8`、信号红 `#e6402a`。无渐变、无玻璃、无装饰插画。
- 字体：Archivo Variable（标题/正文）+ IBM Plex Mono（数据/标注），自托管 woff2。

## 架构

手写的 Node 静态生成器，无前端框架。

```
build.mjs              页面生成（home / works / log / post / about / 404 / rss / sitemap）
src/site.mjs           站点常量与导航
src/templates.mjs      HTML 模板与转义
src/styles/global.css  全部样式
src/scripts/site.js    作品筛选（仅 works 页）
scripts/fetch-works.mjs 合并 GitHub 仓库与 npm 包 -> src/data/works.json
content/log/*.md       文章（frontmatter: title / date / summary / tags / draft）
```

作品索引在构建时生成：GitHub 公开仓库 + npm 包按 `repository` 字段合并，私有仓库不进入索引。`src/data/works.json` 是提交在仓库里的快照，CI 每次构建都会刷新。

## 命令

```bash
npm install
npm run data     # 刷新作品数据（需要已登录的 gh CLI 或 GITHUB_TOKEN）
npm run build    # 生成 dist/
npm run preview  # 构建并启动本地预览 http://127.0.0.1:4173
node scripts/check.mjs   # 链接 + 筛选器自检（需先启动预览）
node scripts/shots.mjs   # 设计复查截图（需本机 Chromium）
node scripts/og.mjs      # 重新生成社交分享图 public/og.png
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
