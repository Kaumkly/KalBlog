import { getSeries } from "@/lib/series/loader";
import type { SeriesNavigation } from "@/lib/series/types";

export function getSeriesNavigation(
  seriesSlug: string,
  chapterSlug: string,
): SeriesNavigation | null {
  const series = getSeries(seriesSlug);

  if (!series) {
    return null;
  }

  const index = series.chapters.findIndex(
    (chapter) => chapter.slug === chapterSlug,
  );

  if (index === -1) {
    return null;
  }

  return {
    prev: index > 0 ? series.chapters[index - 1] : null,
    next:
      index < series.chapters.length - 1 ? series.chapters[index + 1] : null,
    position: index + 1,
    total: series.chapters.length,
  };
}
