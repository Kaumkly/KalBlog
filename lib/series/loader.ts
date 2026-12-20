import fs from "node:fs";
import path from "node:path";

import { parsePostFile } from "@/lib/content/post-file";
import { markdownToPlainText, renderMarkdown } from "@/lib/markdown";
import type { SearchDocument } from "@/lib/search";
import type {
  Series,
  SeriesChapter,
  SeriesChapterMeta,
  SeriesMeta,
  SeriesSummary,
} from "@/lib/series/types";
import {
  assertUniqueChapterOrders,
  parseChapterFileName,
  parseSeriesMeta,
} from "@/lib/series/validate";

const SERIES_DIR = path.join(process.cwd(), "content", "series");

type SeriesModule = {
  meta: SeriesMeta;
  chaptersDir: string;
};

function readJsonFile(filePath: string, source: string): unknown {
  const raw = fs.readFileSync(filePath, "utf8");

  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(`[series] ${source}: 不是合法的 JSON`);
  }
}

function getSeriesModules(): SeriesModule[] {
  if (!fs.existsSync(SERIES_DIR)) {
    return [];
  }

  const modules: SeriesModule[] = [];
  const rootConfig = path.join(SERIES_DIR, "series.json");

  if (fs.existsSync(rootConfig)) {
    const raw = readJsonFile(rootConfig, "content/series/series.json");
    modules.push({
      meta: parseSeriesMeta(raw, "content/series/series.json"),
      chaptersDir: path.join(SERIES_DIR, "chapters"),
    });
  }

  for (const entry of fs.readdirSync(SERIES_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) {
      continue;
    }

    const configPath = path.join(SERIES_DIR, entry.name, "series.json");

    if (!fs.existsSync(configPath)) {
      continue;
    }

    const source = `content/series/${entry.name}/series.json`;
    const raw = readJsonFile(configPath, source);

    modules.push({
      meta: parseSeriesMeta(raw, source, entry.name),
      chaptersDir: path.join(SERIES_DIR, entry.name, "chapters"),
    });
  }

  const seen = new Set<string>();

  for (const module of modules) {
    if (seen.has(module.meta.slug)) {
      throw new Error(`[series] 连载 slug 重复: ${module.meta.slug}`);
    }

    seen.add(module.meta.slug);
  }

  return modules;
}

function findSeriesModule(slug: string): SeriesModule | null {
  return getSeriesModules().find((module) => module.meta.slug === slug) ?? null;
}

function loadSeriesModule(module: SeriesModule): Series {
  const chapterFileNames = fs.existsSync(module.chaptersDir)
    ? fs
        .readdirSync(module.chaptersDir)
        .filter((fileName) => fileName.toLowerCase().endsWith(".md"))
    : [];

  const parsedNames = chapterFileNames.map((fileName) =>
    parseChapterFileName(fileName, `${module.meta.slug}/${fileName}`),
  );

  assertUniqueChapterOrders(parsedNames, module.meta.slug);

  const allChapters: SeriesChapterMeta[] = parsedNames.map(
    ({ fileName, order, slug }) => {
      const { meta } = parsePostFile(path.join(module.chaptersDir, fileName), {
        slug,
        source: `content/series/${module.meta.slug}/chapters/${fileName}`,
      });

      return {
        ...meta,
        seriesSlug: module.meta.slug,
        seriesTitle: module.meta.title,
        order,
      };
    },
  );

  const chapters = allChapters
    .filter((chapter) => !chapter.draft)
    .sort(
      (a, b) => a.order - b.order || a.slug.localeCompare(b.slug, "en"),
    );

  const latestChapter = chapters[chapters.length - 1] ?? null;
  const updatedAt = chapters.reduce<string | null>(
    (latest, chapter) =>
      latest === null || chapter.date > latest ? chapter.date : latest,
    null,
  );

  return {
    ...module.meta,
    chapters,
    chapterCount: chapters.length,
    updatedAt,
    latestChapter,
  };
}

function toSeriesSummary(series: Series): SeriesSummary {
  return {
    slug: series.slug,
    title: series.title,
    description: series.description,
    status: series.status,
    chapterCount: series.chapterCount,
    updatedAt: series.updatedAt,
    latestChapter: series.latestChapter,
  };
}

function sortSeriesList(list: Series[]): Series[] {
  return [...list].sort(
    (a, b) =>
      (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "") ||
      a.title.localeCompare(b.title, "zh-CN"),
  );
}

export function getAllSeries(): SeriesSummary[] {
  return sortSeriesList(getSeriesModules().map(loadSeriesModule)).map(
    toSeriesSummary,
  );
}

export function getSeries(slug: string): Series | null {
  const module = findSeriesModule(slug);

  if (!module) {
    return null;
  }

  return loadSeriesModule(module);
}

export async function getChapter(
  seriesSlug: string,
  chapterSlug: string,
): Promise<SeriesChapter | null> {
  if (
    !seriesSlug ||
    !chapterSlug ||
    /[/\\]|\.\./.test(seriesSlug) ||
    /[/\\]|\.\./.test(chapterSlug)
  ) {
    return null;
  }

  const module = findSeriesModule(seriesSlug);

  if (!module) {
    return null;
  }

  const series = loadSeriesModule(module);
  const chapter = series.chapters.find((item) => item.slug === chapterSlug);

  if (!chapter) {
    return null;
  }

  const filePath = path.join(module.chaptersDir, `${chapter.slug}.md`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  const { body } = parsePostFile(filePath, {
    slug: chapter.slug,
    source: `content/series/${series.slug}/chapters/${chapter.slug}.md`,
  });

  const { html, toc } = await renderMarkdown(body);

  return {
    ...chapter,
    html,
    toc,
  };
}

export function getSeriesSearchDocuments(): SearchDocument[] {
  return getSeriesModules().flatMap((module) => {
    const series = loadSeriesModule(module);

    return series.chapters.map((chapter, index) => {
      const filePath = path.join(module.chaptersDir, `${chapter.slug}.md`);
      const { body } = parsePostFile(filePath, {
        slug: chapter.slug,
        source: `content/series/${series.slug}/chapters/${chapter.slug}.md`,
      });

      return {
        slug: `${series.slug}/${chapter.slug}`,
        url: `/series/${encodeURIComponent(series.slug)}/${encodeURIComponent(chapter.slug)}`,
        title: chapter.title,
        description: chapter.description,
        date: chapter.date,
        tags: chapter.tags,
        body: markdownToPlainText(body).slice(0, 4000),
        seriesTitle: series.title,
        chapterLabel: `第 ${index + 1} 章`,
      };
    });
  });
}
