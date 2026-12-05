import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { TableOfContents } from "@/components/table-of-contents";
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

  return (
    <div className="mx-auto w-full max-w-[74rem] px-6 xl:grid xl:grid-cols-[12rem_minmax(0,42rem)_12rem] xl:gap-10">
      <div aria-hidden="true" className="hidden xl:block" />

      <article className="mx-auto w-full max-w-[42rem] pt-12 sm:pt-16 xl:mx-0 xl:max-w-none">
        <header>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.72rem] text-faint">
            <time dateTime={post.date} className="tabular-nums">
              {post.date}
            </time>
            <span aria-hidden="true">·</span>
            <span>{post.readingTime} 分钟阅读</span>
          </div>
          <h1 className="mt-4 text-balance text-[1.7rem] font-medium leading-[1.45] tracking-[-0.01em] sm:text-[1.9rem]">
            {post.title}
          </h1>
          <p className="mt-4 text-pretty text-[0.9rem] leading-7 text-muted">
            {post.description}
          </p>
        </header>

        <details className="mt-8 border-y border-line py-3 xl:hidden">
          <summary className="cursor-pointer list-none text-[0.78rem] text-muted [&::-webkit-details-marker]:hidden">
            目录
          </summary>
          <div className="mt-3">
            <TableOfContents headings={post.toc} />
          </div>
        </details>

        <div
          className="prose mt-10"
          dangerouslySetInnerHTML={{ __html: post.html }}
        />

        {post.tags.length > 0 && (
          <div className="mt-12 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-5 text-[0.75rem] text-muted">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/tags/${encodeURIComponent(tag)}`}
                className="transition-colors hover:text-accent"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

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
      </article>

      <aside className="hidden xl:block">
        <div className="pt-16">
          <div className="sticky top-12 max-h-[calc(100vh-8rem)] overflow-y-auto pr-1">
            <p className="mb-3 text-[0.68rem] tracking-[0.18em] text-faint">
              目录
            </p>
            <TableOfContents headings={post.toc} />
          </div>
        </div>
      </aside>
    </div>
  );
}
