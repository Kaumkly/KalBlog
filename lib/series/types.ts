import type { ParsedPostMeta } from "@/lib/content/post-file";
import type { TocHeading } from "@/lib/markdown";

export type SeriesStatus = "ongoing" | "completed";

export type SeriesMeta = {
  slug: string;
  title: string;
  description: string;
  status: SeriesStatus;
};

export type SeriesChapterMeta = ParsedPostMeta & {
  seriesSlug: string;
  seriesTitle: string;
  order: number;
};

export type SeriesChapter = SeriesChapterMeta & {
  html: string;
  toc: TocHeading[];
};

export type SeriesSummary = SeriesMeta & {
  chapterCount: number;
  updatedAt: string | null;
  latestChapter: SeriesChapterMeta | null;
};

export type Series = SeriesMeta & {
  chapters: SeriesChapterMeta[];
  chapterCount: number;
  updatedAt: string | null;
  latestChapter: SeriesChapterMeta | null;
};

export type SeriesNavigation = {
  prev: SeriesChapterMeta | null;
  next: SeriesChapterMeta | null;
  position: number;
  total: number;
};
