import type { MetadataRoute } from "next";

import { getAllPosts, getAllTags } from "@/lib/posts";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const tags = getAllTags();
  const latest = posts[0]?.date;

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: site.url,
      lastModified: latest,
      changeFrequency: "monthly",
      priority: 1,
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

  return [...staticRoutes, ...postRoutes, ...tagRoutes];
}
