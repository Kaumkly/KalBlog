import type { Metadata } from "next";
import Link from "next/link";

import { ogImage } from "@/lib/og";
import { getAllSeries, type SeriesStatus } from "@/lib/series";

export const metadata: Metadata = {
  title: "连载",
  description: "正在连载的故事与系列文章。",
  alternates: { canonical: "/series" },
  openGraph: { url: "/series", images: [ogImage] },
};

const statusLabels: Record<SeriesStatus, string> = {
  ongoing: "连载中",
  completed: "已完结",
};

export default function SeriesListPage() {
  const seriesList = getAllSeries();

  return (
    <div className="mx-auto w-full max-w-[45rem] px-6 pt-12 sm:pt-16">
      <header>
        <h1 className="text-[1.4rem] font-medium tracking-[-0.01em]">连载</h1>
        <p className="mt-2 text-[0.78rem] text-faint">
          共 {seriesList.length} 部
        </p>
      </header>

      <div className="mt-10">
        {seriesList.length === 0 ? (
          <p className="text-sm text-muted">还没有连载。</p>
        ) : (
          <ul>
            {seriesList.map((series) => (
              <li
                key={series.slug}
                className="border-b border-line last:border-b-0"
              >
                <Link
                  href={`/series/${encodeURIComponent(series.slug)}`}
                  className="group block py-5"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="text-[1rem] font-medium leading-7 text-ink transition-colors group-hover:text-accent">
                      {series.title}
                    </h2>
                    <span className="shrink-0 text-[0.68rem] text-faint">
                      {statusLabels[series.status]}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[0.85rem] leading-6 text-muted">
                    {series.description}
                  </p>
                  <p className="mt-2 text-[0.7rem] tabular-nums text-faint">
                    共 {series.chapterCount} 章
                    {series.updatedAt ? ` · 更新于 ${series.updatedAt}` : ""}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
