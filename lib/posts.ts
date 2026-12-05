import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

import {
  estimateReadingTime,
  markdownToPlainText,
  renderMarkdown,
  type TocHeading,
} from "@/lib/markdown";
import type { SearchDocument } from "@/lib/search";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");
const ABOUT_FILE = path.join(process.cwd(), "content", "about.md");

export type PostMeta = {
  slug: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  draft: boolean;
  readingTime: number;
};

export type Post = PostMeta & {
  html: string;
  toc: TocHeading[];
};

type LoadedPost = {
  meta: PostMeta;
  body: string;
};

const pad = (value: number) => String(value).padStart(2, "0");

const toIsoDate = (date: Date) =>
  `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;

function normalizeDate(value: unknown, source: string): string {
  if (value instanceof Date) {
    return toIsoDate(value);
  }

  if (typeof value === "string") {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    if (match) {
      return match[0];
    }

    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return toIsoDate(parsed);
    }
  }

  throw new Error(`[posts] ${source}: date 必须是 YYYY-MM-DD 格式`);
}

function readPost(fileName: string): LoadedPost {
  const filePath = path.join(POSTS_DIR, fileName);
  const source = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(source);

  const slug = fileName.replace(/\.md$/, "");
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const description =
    typeof data.description === "string" ? data.description.trim() : "";

  if (!title) {
    throw new Error(`[posts] ${fileName}: 缺少 title`);
  }

  if (!description) {
    throw new Error(`[posts] ${fileName}: 缺少 description`);
  }

  const tags = Array.isArray(data.tags)
    ? data.tags.map((tag) => String(tag).trim()).filter(Boolean)
    : [];

  return {
    meta: {
      slug,
      title,
      date: normalizeDate(data.date, fileName),
      description,
      tags,
      draft: data.draft === true,
      readingTime: estimateReadingTime(content),
    },
    body: content,
  };
}

function listPostFiles(): string[] {
  if (!fs.existsSync(POSTS_DIR)) {
    return [];
  }

  return fs
    .readdirSync(POSTS_DIR)
    .filter((fileName) => fileName.endsWith(".md"));
}

export function getAllPosts(): PostMeta[] {
  return listPostFiles()
    .map(readPost)
    .filter(({ meta }) => !meta.draft)
    .map(({ meta }) => meta)
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "zh-CN"),
    );
}

export async function getPost(slug: string): Promise<Post | null> {
  if (!slug || /[/\\]|\.\./.test(slug)) {
    return null;
  }

  const fileName = `${slug}.md`;
  if (!fs.existsSync(path.join(POSTS_DIR, fileName))) {
    return null;
  }

  const { meta, body } = readPost(fileName);
  if (meta.draft) {
    return null;
  }

  const { html, toc } = await renderMarkdown(body);
  return { ...meta, html, toc };
}

export function getPostsByTag(tag: string): PostMeta[] {
  return getAllPosts().filter((post) => post.tags.includes(tag));
}

export function getAllTags(): { tag: string; count: number }[] {
  const counts = new Map<string, number>();

  for (const post of getAllPosts()) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort(
      (a, b) =>
        b.count - a.count || a.tag.localeCompare(b.tag, "zh-CN"),
    );
}

export function groupPostsByYear(
  posts: PostMeta[],
): { year: string; posts: PostMeta[] }[] {
  const groups = new Map<string, PostMeta[]>();

  for (const post of posts) {
    const year = post.date.slice(0, 4);
    const group = groups.get(year) ?? [];
    group.push(post);
    groups.set(year, group);
  }

  return [...groups.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([year, group]) => ({ year, posts: group }));
}

export function getSearchDocuments(): SearchDocument[] {
  return getAllPosts().map((post) => {
    const source = fs.readFileSync(
      path.join(POSTS_DIR, `${post.slug}.md`),
      "utf8",
    );
    const { content } = matter(source);

    return {
      slug: post.slug,
      title: post.title,
      description: post.description,
      date: post.date,
      tags: post.tags,
      body: markdownToPlainText(content).slice(0, 4000),
    };
  });
}

export async function getAbout(): Promise<{
  html: string;
  toc: TocHeading[];
}> {
  if (!fs.existsSync(ABOUT_FILE)) {
    return { html: "", toc: [] };
  }

  const source = fs.readFileSync(ABOUT_FILE, "utf8");
  const { content } = matter(source);
  return renderMarkdown(content);
}
