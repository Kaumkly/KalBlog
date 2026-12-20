import type { MetadataRoute } from "next";

import { getAllTags } from "@/lib/articles";
import { getAllPosts } from "@/lib/posts";
import { getAllSeries, getSeries } from "@/lib/series";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const tags = getAllTags();
  const seriesList = getAllSeries();
  const latest = [
    ...posts.map((post) => post.date),
    ...seriesList.flatMap((series) =>
      series.latestChapter ? [series.latestChapter.date] : [],
    ),
  ]
    .sort()
    .at(-1);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: site.url,
      lastModified: latest,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${site.url}/series`,
      lastModified: latest,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${site.url}/archive`,
      lastModified: latest,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${site.url}/tags`,
      lastModified: latest,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${site.url}/friends`,
      lastModified: latest,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${site.url}/about`,
      lastModified: latest,
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${site.url}/posts/${encodeURIComponent(post.slug)}`,
    lastModified: post.date,
    changeFrequency: "yearly",
    priority: 0.8,
  }));

  const tagRoutes: MetadataRoute.Sitemap = tags.map(({ tag }) => ({
    url: `${site.url}/tags/${encodeURIComponent(tag)}`,
    lastModified: latest,
    changeFrequency: "monthly",
    priority: 0.4,
  }));

  const seriesRoutes: MetadataRoute.Sitemap = seriesList.flatMap((summary) => {
    const series = getSeries(summary.slug);

    if (!series) {
      return [];
    }

    const detail: MetadataRoute.Sitemap[number] = {
      url: `${site.url}/series/${encodeURIComponent(series.slug)}`,
      lastModified: series.updatedAt ?? latest,
      changeFrequency: "monthly",
      priority: 0.7,
    };

    const chapterRoutes: MetadataRoute.Sitemap = series.chapters.map(
      (chapter) => ({
        url: `${site.url}/series/${encodeURIComponent(series.slug)}/${encodeURIComponent(chapter.slug)}`,
        lastModified: chapter.date,
        changeFrequency: "yearly",
        priority: 0.75,
      }),
    );

    return [detail, ...chapterRoutes];
  });

  return [...staticRoutes, ...postRoutes, ...tagRoutes, ...seriesRoutes];
}
