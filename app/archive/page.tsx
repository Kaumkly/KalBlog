import type { Metadata } from "next";

import { PostList } from "@/components/post-list";
import { getAllArticles } from "@/lib/articles";
import { ogImage } from "@/lib/og";
import { groupPostsByYear } from "@/lib/posts";

export const metadata: Metadata = {
  title: "归档",
  alternates: { canonical: "/archive" },
  openGraph: { url: "/archive", images: [ogImage] },
};

export default function ArchivePage() {
  const groups = groupPostsByYear(getAllArticles());

  return (
    <div className="mx-auto w-full max-w-[45rem] px-6 pt-12 sm:pt-16">
      <header>
        <h1 className="text-[1.4rem] font-medium tracking-[-0.01em]">归档</h1>
        <p className="mt-2 text-[0.78rem] text-faint">
          共 {groups.reduce((total, group) => total + group.posts.length, 0)} 篇
        </p>
      </header>

      <div className="mt-10">
        {groups.length === 0 ? (
          <p className="text-sm text-muted">还没有文章。</p>
        ) : (
          groups.map((group) => (
            <section key={group.year} className="mb-12 last:mb-0">
              <h2 className="mb-1 text-[0.7rem] tracking-[0.18em] text-faint">
                {group.year}
              </h2>
              <PostList posts={group.posts} />
            </section>
          ))
        )}
      </div>
    </div>
  );
}
