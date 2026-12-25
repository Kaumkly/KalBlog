import type { Metadata } from "next";
import Link from "next/link";

import { MomentCard } from "@/components/moment-card";
import { PostList } from "@/components/post-list";
import { getAllMoments } from "@/lib/moments";
import { ogImage } from "@/lib/og";
import { getAllPosts, groupPostsByYear } from "@/lib/posts";
import { getAllSeries, type SeriesStatus } from "@/lib/series";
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

const statusLabels: Record<SeriesStatus, string> = {
  ongoing: "连载中",
  completed: "已完结",
};

export default async function HomePage() {
  const posts = getAllPosts();
  const groups = groupPostsByYear(posts);
  const seriesList = getAllSeries();
  const moments = (await getAllMoments()).slice(0, 5);
  const [firstLine, secondLine] = site.tagline.split(/(?<=\.)\s+/, 2);

  return (
    <div className="relative mx-auto w-full max-w-[45rem] px-6">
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

      {seriesList.length > 0 && (
        <section className="pb-10">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-[0.7rem] tracking-[0.18em] text-faint">
              连载
            </h2>
            <Link
              href="/series"
              className="text-[0.7rem] text-faint transition-colors hover:text-ink"
            >
              全部连载 →
            </Link>
          </div>
          <ul className="mt-1">
            {seriesList.map((series) => (
              <li
                key={series.slug}
                className="border-b border-line last:border-b-0"
              >
                <div className="py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <Link
                      href={`/series/${encodeURIComponent(series.slug)}`}
                      className="text-[1rem] font-medium leading-7 text-ink transition-colors hover:text-accent"
                    >
                      {series.title}
                    </Link>
                    <span className="shrink-0 text-[0.68rem] text-faint">
                      {statusLabels[series.status]} · 共 {series.chapterCount} 章
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[0.85rem] leading-6 text-muted">
                    {series.description}
                  </p>
                  {series.latestChapter && (
                    <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[0.7rem] text-faint">
                      <span>最新章节</span>
                      <Link
                        href={`/series/${encodeURIComponent(series.slug)}/${encodeURIComponent(series.latestChapter.slug)}`}
                        className="text-muted transition-colors hover:text-accent"
                      >
                        {series.latestChapter.title}
                      </Link>
                      <time
                        dateTime={series.latestChapter.date}
                        className="tabular-nums"
                      >
                        {series.latestChapter.date}
                      </time>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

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

      {moments.length > 0 && (
        <aside
          aria-label="最新动态"
          className="hidden xl:absolute xl:left-full xl:top-16 xl:ml-6 xl:block xl:w-56"
        >
          <div className="rounded-md border border-line bg-paper p-4">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-[0.7rem] tracking-[0.18em] text-faint">
                动态
              </h2>
              <Link
                href="/moments"
                className="text-[0.68rem] text-faint transition-colors hover:text-ink"
              >
                全部 →
              </Link>
            </div>

            <div className="mt-4 space-y-4">
              {moments.map((moment) => (
                <MomentCard key={moment.slug} moment={moment} compact />
              ))}
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
