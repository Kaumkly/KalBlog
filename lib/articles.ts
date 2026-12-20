import { getAllPosts } from "@/lib/posts";
import { getAllSeries, getSeries } from "@/lib/series";

export type ArticleListItem = {
  slug: string;
  url: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  readingTime: number;
  seriesSlug?: string;
  seriesTitle?: string;
  chapterLabel?: string;
};

function getSeriesArticles(): ArticleListItem[] {
  return getAllSeries().flatMap((summary) => {
    const series = getSeries(summary.slug);

    if (!series) {
      return [];
    }

    return series.chapters.map((chapter, index) => ({
      slug: chapter.slug,
      url: `/series/${encodeURIComponent(series.slug)}/${encodeURIComponent(chapter.slug)}`,
      title: chapter.title,
      date: chapter.date,
      description: chapter.description,
      tags: chapter.tags,
      readingTime: chapter.readingTime,
      seriesSlug: series.slug,
      seriesTitle: series.title,
      chapterLabel: `第 ${index + 1} 章`,
    }));
  });
}

export function getAllArticles(): ArticleListItem[] {
  const posts: ArticleListItem[] = getAllPosts().map((post) => ({
    slug: post.slug,
    url: `/posts/${encodeURIComponent(post.slug)}`,
    title: post.title,
    date: post.date,
    description: post.description,
    tags: post.tags,
    readingTime: post.readingTime,
  }));

  return [...posts, ...getSeriesArticles()].sort(
    (a, b) =>
      b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "zh-CN"),
  );
}

export function getAllTags(): { tag: string; count: number }[] {
  const counts = new Map<string, number>();

  for (const article of getAllArticles()) {
    for (const tag of article.tags) {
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

export function getArticlesByTag(tag: string): ArticleListItem[] {
  return getAllArticles().filter((article) => article.tags.includes(tag));
}
