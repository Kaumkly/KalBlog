import type { Metadata } from "next";

import { PostList } from "@/components/post-list";
import { ogImage } from "@/lib/og";
import { getAllPosts, groupPostsByYear } from "@/lib/posts";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: "/",
    images: [ogImage],
  },
};

export default function HomePage() {
  const posts = getAllPosts();
  const groups = groupPostsByYear(posts);
  const [firstLine, secondLine] = site.tagline.split(/(?<=\.)\s+/, 2);

  return (
    <div className="mx-auto w-full max-w-[45rem] px-6">
      <h1 className="sr-only">{site.name}</h1>
      <section className="pb-20 pt-16 sm:pt-20">
        <p className="max-w-[30rem] text-[1.3rem] leading-[1.85] tracking-[-0.01em] text-ink sm:text-[1.45rem]">
          {firstLine}
          {secondLine ? (
            <>
              <br className="hidden sm:block" /> {secondLine}
            </>
          ) : null}
        </p>
        <p className="mt-5 text-[0.8rem] text-faint">
          这里记录着她的想法、思考与情绪
        </p>
      </section>

      <div className="pb-8">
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
