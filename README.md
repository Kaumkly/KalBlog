# Kal

一个安静的个人博客。Next.js 16 + TypeScript + Tailwind CSS v4，内容为仓库内的 Markdown，构建期生成静态页面，可直接部署到 Vercel。

## 本地开发

```bash
pnpm install
pnpm dev
```

打开 <http://localhost:3000>。

```bash
pnpm build     # 生产构建
pnpm start     # 本地运行生产构建
pnpm typecheck # TypeScript 类型检查
```

## 写文章

在 `content/posts/` 下新建 `.md` 文件，文件名就是 URL：

```
content/posts/my-post.md  ->  /posts/my-post
```

开头需要 frontmatter：

```yaml
---
title: 文章标题
date: 2026-12-04
description: 一句话摘要，会显示在列表和搜索结果里。
tags: [随笔, 代码]
draft: false
---

正文从这里开始。
```

- 支持 GFM：表格、任务列表、脚注、删除线等。
- 支持 LaTeX 公式：行内公式使用 `$...$`，块级公式使用 `$$...$$`，普通美元符号写成 `\$`。
- 公式在构建时由 KaTeX 渲染成静态 HTML + CSS，不引入客户端渲染脚本。
- 代码块在构建时用 Shiki 高亮，不引入运行时依赖。
- `draft: true` 的文章不会出现在页面和搜索索引中。
- 文章内的 `##` / `###` 标题会自动生成右侧目录。

## 写动态

动态写在 `content/feeds/feeds.md`，每条动态之间用单独一行的 `<!-- cut-line -->` 分隔：

```markdown
---
date: 2026-12-25
time: "21:30"
tags: [日常]
pinned: false
draft: false
---

今天终于把动态功能写完了。

<!-- cut-line -->

---
date: 2026-12-26
time: "09:00"
tags: [日常, 代码]
---

第二条动态。
```

- `date` 必填，`YYYY-MM-DD`。
- `time` 可选，格式 `HH:mm`，需要加引号。
- `tags` 可选。
- `draft: true` 不会显示；`pinned: true` 会置顶。
- 动态支持普通 Markdown、图片、代码块和 LaTeX 公式。
- 站点页面地址为 `/moments`。

## 写连载

连载放在 `content/series/` 下，每个连载一个独立模块：

```text
content/series/
  series.json
  chapters/
    01-foreword.md
    10-memory.md
    11-memory.md
```

`series.json`：

```json
{
  "slug": "xiaokal-memoir",
  "title": "小Kal 的回忆录",
  "description": "从一个普通县城的小孩讲起。",
  "status": "ongoing"
}
```

- `slug` 决定访问路径：`/series/xiaokal-memoir`。
- `status` 支持 `ongoing` / `completed`。
- 章节文件名必须以数字序号开头，序号决定章节顺序，例如 `01-foreword.md`。
- 章节 frontmatter 与普通文章一致，不需要填写连载信息；`draft: true` 的章节不会展示。

也可以继续在 `content/series/<slug>/series.json` 下新增其他连载模块。

## 修改站点信息

站点名、作者、签名、描述和站点 URL 都在 `lib/site.ts` 一处配置。

关于页面的内容在 `content/about.md`。

## 友链

友链数据在 `content/friends.ts`，按数组顺序展示：

```ts
{
  name: "朋友的名字",              // 必填
  url: "https://example.com",     // 必填，仅支持 http/https
  description: "一句话介绍。",     // 可选
  avatar: "https://.../a.png",    // 可选，支持完整 URL 或 /icon.jpg
}
```

页面还包含「申请友链」和「本站信息」区块，邮箱读取 `lib/site.ts` 中的 `links.email`。

## 部署到 Vercel

仓库地址：<https://github.com/Kaumkly/KalBlog>

1. 在 Vercel 中 Import 该仓库，Framework Preset 会自动识别为 Next.js。
2. Install Command 与 Build Command 保持默认即可，Vercel 会依据 `packageManager` 和 `pnpm-lock.yaml` 使用 pnpm。
3. 项目已在 `package.json` 中声明 `engines.node >= 20.9`，无需环境变量即可完成首次部署。
4. 绑定自定义域名后，建议设置 `NEXT_PUBLIC_SITE_URL`，让 canonical、sitemap 与 OG 图使用正式域名。

可选环境变量：

| 变量 | 作用 |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | 自定义站点地址，例如 `https://kal.example.com`。用于 canonical、sitemap 和 OG 图。 |

未设置时会自动读取 `VERCEL_PROJECT_PRODUCTION_URL`，本地则回退到 `http://localhost:3000`。

## 目录结构

```
app/                页面与路由
  posts/[slug]/     文章页
  tags/             标签页
  archive/          归档
  friends/          友链
  about/            关于
  og/               社交分享图
  search-index.json 搜索索引
components/         页面组件
content/
  posts/            Markdown 文章
  about.md          关于页内容
  friends.ts        友链数据
lib/
  site.ts           站点配置
  posts.ts          文章读取与处理
  friends.ts        友链读取与校验
  markdown.ts       Markdown 渲染管线
  og.ts             分享图元数据
```
