import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

import { estimateReadingTime } from "@/lib/markdown";

export interface ParsedPostMeta {
  slug: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  draft: boolean;
  readingTime: number;
}

export interface LoadedPostFile {
  meta: ParsedPostMeta;
  body: string;
}

export interface ParsePostFileOptions {
  slug?: string;
  source?: string;
}

const pad = (value: number) => String(value).padStart(2, "0");

const toIsoDate = (date: Date) =>
  `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;

export function normalizeDate(value: unknown, source: string): string {
  if (value instanceof Date) {
    if (!Number.isNaN(value.getTime())) {
      return toIsoDate(value);
    }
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

  throw new Error(`[post-file] ${source}: date 必须是 YYYY-MM-DD 格式`);
}

function normalizeTags(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((tag) => String(tag).trim())
    .filter(Boolean);
}

function getSlugFromFileName(filePath: string): string {
  return path.basename(filePath).replace(/\.md$/i, "");
}

export function parsePostFile(
  filePath: string,
  options: ParsePostFileOptions = {},
): LoadedPostFile {
  const source = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(source);
  const sourceName = options.source ?? filePath;
  const slug = (options.slug ?? getSlugFromFileName(filePath)).trim();

  if (!slug) {
    throw new Error(`[post-file] ${sourceName}: 缺少 slug`);
  }

  const title = typeof data.title === "string" ? data.title.trim() : "";
  const description =
    typeof data.description === "string" ? data.description.trim() : "";

  if (!title) {
    throw new Error(`[post-file] ${sourceName}: 缺少 title`);
  }

  if (!description) {
    throw new Error(`[post-file] ${sourceName}: 缺少 description`);
  }

  return {
    meta: {
      slug,
      title,
      date: normalizeDate(data.date, sourceName),
      description,
      tags: normalizeTags(data.tags),
      draft: data.draft === true,
      readingTime: estimateReadingTime(content),
    },
    body: content,
  };
}
