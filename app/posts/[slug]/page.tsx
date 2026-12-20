import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArticleView } from "@/components/article-view";
import { ogImage } from "@/lib/og";
import { getAllPosts, getPost } from "@/lib/posts";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

function decodeSlug(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const slug = decodeSlug((await params).slug);
  const post = await getPost(slug);

  if (!post) {
    return {};
  }

  return {
    title: post.title,
    description: post.description,
    alternates: {
      canonical: `/posts/${encodeURIComponent(post.slug)}`,
    },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: `/posts/${encodeURIComponent(post.slug)}`,
      publishedTime: post.date,
      tags: post.tags,
      images: [{ ...ogImage, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: ["/og"],
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const slug = decodeSlug((await params).slug);
  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  const posts = getAllPosts();
  const index = posts.findIndex((item) => item.slug === post.slug);
  const newer = index > 0 ? posts[index - 1] : null;
  const older =
    index >= 0 && index < posts.length - 1 ? posts[index + 1] : null;

  const footer = (
    <nav
      aria-label="上一篇与下一篇"
      className="mt-10 grid gap-4 border-t border-line pt-6 text-[0.82rem] sm:grid-cols-2"
    >
      {newer ? (
        <Link
          href={`/posts/${encodeURIComponent(newer.slug)}`}
          className="group min-w-0"
        >
          <span className="text-[0.68rem] text-faint">上一篇</span>
          <span className="mt-1 block truncate leading-6 text-ink transition-colors group-hover:text-accent">
            {newer.title}
          </span>
        </Link>
      ) : (
        <span aria-hidden="true" />
      )}

      {older ? (
        <Link
          href={`/posts/${encodeURIComponent(older.slug)}`}
          className="group min-w-0 sm:text-right"
        >
          <span className="text-[0.68rem] text-faint">下一篇</span>
          <span className="mt-1 block truncate leading-6 text-ink transition-colors group-hover:text-accent">
            {older.title}
          </span>
        </Link>
      ) : (
        <span aria-hidden="true" />
      )}
    </nav>
  );

  return (
    <ArticleView
      title={post.title}
      date={post.date}
      description={post.description}
      readingTime={post.readingTime}
      tags={post.tags}
      html={post.html}
      toc={post.toc}
      footer={footer}
    />
  );
}
