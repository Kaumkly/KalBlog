import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PostList } from "@/components/post-list";
import { getAllTags, getArticlesByTag } from "@/lib/articles";

export const dynamicParams = false;

function decodeTag(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function generateStaticParams() {
  return getAllTags().map(({ tag }) => ({ tag }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const tag = decodeTag((await params).tag);

  return {
    title: `#${tag}`,
    description: `标签 ${tag} 下的文章。`,
    alternates: { canonical: `/tags/${encodeURIComponent(tag)}` },
  };
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const tag = decodeTag((await params).tag);
  const posts = getArticlesByTag(tag);

  if (posts.length === 0) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-[45rem] px-6 pt-12 sm:pt-16">
      <header>
        <Link
          href="/tags"
          className="text-[0.72rem] text-faint transition-colors hover:text-ink"
        >
          ← 全部标签
        </Link>
        <h1 className="mt-5 text-[1.4rem] font-medium tracking-[-0.01em]">
          #{tag}
        </h1>
        <p className="mt-2 text-[0.78rem] text-faint">共 {posts.length} 篇</p>
      </header>

      <div className="mt-10">
        <PostList posts={posts} />
      </div>
    </div>
  );
}
