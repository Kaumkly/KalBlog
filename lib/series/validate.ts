import type { SeriesMeta, SeriesStatus } from "@/lib/series/types";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function validateSlug(slug: string, source: string): string {
  const value = slug.trim();

  if (!value || !SLUG_PATTERN.test(value)) {
    throw new Error(
      `[series] ${source}: slug 只能包含小写字母、数字和连字符`,
    );
  }

  return value;
}

export function parseSeriesMeta(
  raw: unknown,
  source: string,
  directorySlug?: string,
): SeriesMeta {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error(`[series] ${source}: 配置必须是 JSON 对象`);
  }

  const config = raw as Record<string, unknown>;
  const title = typeof config.title === "string" ? config.title.trim() : "";
  const description =
    typeof config.description === "string" ? config.description.trim() : "";

  if (!title) {
    throw new Error(`[series] ${source}: 缺少 title`);
  }

  if (!description) {
    throw new Error(`[series] ${source}: 缺少 description`);
  }

  const configSlug = typeof config.slug === "string" ? config.slug.trim() : "";
  const slugSource = configSlug || directorySlug;

  if (!slugSource) {
    throw new Error(`[series] ${source}: 缺少 slug`);
  }

  let status: SeriesStatus = "ongoing";

  if (config.status !== undefined) {
    if (config.status !== "ongoing" && config.status !== "completed") {
      throw new Error(
        `[series] ${source}: status 只能是 ongoing 或 completed`,
      );
    }

    status = config.status;
  }

  return {
    slug: validateSlug(slugSource, source),
    title,
    description,
    status,
  };
}

export type ParsedChapterFileName = {
  fileName: string;
  order: number;
  slug: string;
};

export function parseChapterFileName(
  fileName: string,
  source: string,
): ParsedChapterFileName {
  const match = /^(\d+)-.+\.md$/i.exec(fileName);

  if (!match) {
    throw new Error(
      `[series] ${source}: 章节文件名必须形如 01-name.md`,
    );
  }

  const order = Number(match[1]);

  if (!Number.isInteger(order) || order <= 0) {
    throw new Error(`[series] ${source}: 章节序号必须是正整数`);
  }

  return {
    fileName,
    order,
    slug: fileName.replace(/\.md$/i, ""),
  };
}

export function assertUniqueChapterOrders(
  chapters: ParsedChapterFileName[],
  source: string,
) {
  const seen = new Map<number, string>();

  for (const chapter of chapters) {
    const existing = seen.get(chapter.order);

    if (existing) {
      throw new Error(
        `[series] ${source}: 章节序号 ${chapter.order} 重复（${existing} 与 ${chapter.fileName}）`,
      );
    }

    seen.set(chapter.order, chapter.fileName);
  }
}
