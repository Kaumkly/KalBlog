import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ogImage } from "@/lib/og";
import {
  getAllSeries,
  getSeries,
  type SeriesStatus,
} from "@/lib/series";

export const dynamicParams = false;

function decodeParam(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

const statusLabels: Record<SeriesStatus, string> = {
  ongoing: "连载中",
  completed: "已完结",
};

export function generateStaticParams() {
  return getAllSeries().map((series) => ({ series: series.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ series: string }>;
}): Promise<Metadata> {
  const slug = decodeParam((await params).series);
  const series = getSeries(slug);

  if (!series) {
    return {};
  }

  return {
    title: series.title,
    description: series.description,
    alternates: {
      canonical: `/series/${encodeURIComponent(series.slug)}`,
    },
    openGraph: {
      type: "website",
      title: series.title,
      description: series.description,
      url: `/series/${encodeURIComponent(series.slug)}`,
      images: [{ ...ogImage, alt: series.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: series.title,
      description: series.description,
      images: ["/og"],
    },
  };
}

export default async function SeriesPage({
  params,
}: {
  params: Promise<{ series: string }>;
}) {
  const slug = decodeParam((await params).series);
  const series = getSeries(slug);

  if (!series) {
    notFound();
  }

  const firstChapter = series.chapters[0] ?? null;

  return (
    <div className="mx-auto w-full max-w-[45rem] px-6 pt-12 sm:pt-16">
      <header>
        <Link
          href="/series"
          className="text-[0.72rem] text-faint transition-colors hover:text-ink"
        >
          ← 全部连载
        </Link>

        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <h1 className="text-[1.4rem] font-medium tracking-[-0.01em]">
            {series.title}
          </h1>
          <span className="shrink-0 text-[0.7rem] text-faint">
            {statusLabels[series.status]}
          </span>
        </div>

        <p className="mt-3 text-[0.9rem] leading-7 text-muted">
          {series.description}
        </p>
        <p className="mt-2 text-[0.78rem] text-faint">
          共 {series.chapterCount} 章
          {series.updatedAt ? ` · 更新于 ${series.updatedAt}` : ""}
        </p>

        {firstChapter && (
          <Link
            href={`/series/${encodeURIComponent(series.slug)}/${encodeURIComponent(firstChapter.slug)}`}
            className="mt-6 inline-block text-[0.8rem] text-ink underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
          >
            开始阅读
          </Link>
        )}
      </header>

      <div className="mt-10">
        {series.chapters.length === 0 ? (
          <p className="text-sm text-muted">还没有已发布章节。</p>
        ) : (
          <ol>
            {series.chapters.map((chapter, index) => (
              <li
                key={chapter.slug}
                className="border-b border-line last:border-b-0"
              >
                <Link
                  href={`/series/${encodeURIComponent(series.slug)}/${encodeURIComponent(chapter.slug)}`}
                  className="group grid gap-1 py-5 sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-5"
                >
                  <span className="pt-[0.3rem] text-[0.75rem] tabular-nums text-faint">
                    第 {index + 1} 章
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-[1rem] font-medium leading-7 text-ink transition-colors group-hover:text-accent">
                      {chapter.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-[0.85rem] leading-6 text-muted">
                      {chapter.description}
                    </p>
                    <p className="mt-1 text-[0.68rem] tabular-nums text-faint">
                      {chapter.date} · {chapter.readingTime} 分钟阅读
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
