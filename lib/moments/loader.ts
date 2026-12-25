import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

import { normalizeDate } from "@/lib/content/post-file";
import { renderMarkdown } from "@/lib/markdown";

const FEEDS_FILE = path.join(process.cwd(), "content", "feeds", "feeds.md");
const CUT_LINE = /^[ \t]*<!--\s*cut-line\s*-->[ \t]*$/gm;

export type MomentMeta = {
  slug: string;
  date: string;
  time: string | null;
  tags: string[];
  draft: boolean;
  pinned: boolean;
};

export type Moment = MomentMeta & {
  html: string;
};

function normalizeTime(value: unknown, source: string): string | null {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    throw new Error(`[moments] ${source}: time 必须是 HH:mm 格式`);
  }

  const time = value.trim();

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new Error(`[moments] ${source}: time 必须是 HH:mm 格式`);
  }

  return time;
}

function normalizeTags(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((tag) => String(tag).trim()).filter(Boolean);
}

export async function getAllMoments(): Promise<Moment[]> {
  if (!fs.existsSync(FEEDS_FILE)) {
    return [];
  }

  const source = fs
    .readFileSync(FEEDS_FILE, "utf8")
    .replace(/\r\n/g, "\n");

  const blocks = source
    .split(CUT_LINE)
    .map((block) => block.trim())
    .filter(Boolean);

  const seenSlugs = new Map<string, number>();
  const moments: Moment[] = [];

  for (let index = 0; index < blocks.length; index++) {
    const sourceName = `content/feeds/feeds.md#moment-${index + 1}`;
    const { data, content } = matter(blocks[index]);
    const date = normalizeDate(data.date, sourceName);
    const time = normalizeTime(data.time, sourceName);
    const body = content.trim();

    if (!body) {
      throw new Error(`[moments] ${sourceName}: 正文不能为空`);
    }

    const baseSlug = time ? `${date}-${time.replace(":", "")}` : date;
    const count = seenSlugs.get(baseSlug) ?? 0;
    const slug = count === 0 ? baseSlug : `${baseSlug}-${count + 1}`;
    seenSlugs.set(baseSlug, count + 1);

    const { html } = await renderMarkdown(body);

    moments.push({
      slug,
      date,
      time,
      tags: normalizeTags(data.tags),
      draft: data.draft === true,
      pinned: data.pinned === true,
      html,
    });
  }

  return moments
    .filter((moment) => !moment.draft)
    .sort((a, b) => {
      if (a.pinned !== b.pinned) {
        return a.pinned ? -1 : 1;
      }

      return (
        b.date.localeCompare(a.date) ||
        (b.time ?? "").localeCompare(a.time ?? "")
      );
    });
}
