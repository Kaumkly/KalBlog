import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArticleView } from "@/components/article-view";
import { ogImage } from "@/lib/og";
import {
  getAllSeries,
  getChapter,
  getSeries,
  getSeriesNavigation,
} from "@/lib/series";

export const dynamicParams = false;

function decodeParam(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function generateStaticParams() {
  return getAllSeries().flatMap((summary) => {
    const series = getSeries(summary.slug);

    if (!series) {
      return [];
    }

    return series.chapters.map((chapter) => ({
      series: series.slug,
      chapter: chapter.slug,
    }));
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ series: string; chapter: string }>;
}): Promise<Metadata> {
  const { series: seriesParam, chapter: chapterParam } = await params;
  const seriesSlug = decodeParam(seriesParam);
  const chapterSlug = decodeParam(chapterParam);
  const chapter = await getChapter(seriesSlug, chapterSlug);

  if (!chapter) {
    return {};
  }

  return {
    title: chapter.title,
    description: chapter.description,
    alternates: {
      canonical: `/series/${encodeURIComponent(seriesSlug)}/${encodeURIComponent(chapterSlug)}`,
    },
    openGraph: {
      type: "article",
      title: chapter.title,
      description: chapter.description,
      url: `/series/${encodeURIComponent(seriesSlug)}/${encodeURIComponent(chapterSlug)}`,
      publishedTime: chapter.date,
      tags: chapter.tags,
      images: [{ ...ogImage, alt: chapter.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: chapter.title,
      description: chapter.description,
      images: ["/og"],
    },
  };
}

export default async function SeriesChapterPage({
  params,
}: {
  params: Promise<{ series: string; chapter: string }>;
}) {
  const { series: seriesParam, chapter: chapterParam } = await params;
  const seriesSlug = decodeParam(seriesParam);
  const chapterSlug = decodeParam(chapterParam);
  const chapter = await getChapter(seriesSlug, chapterSlug);

  if (!chapter) {
    notFound();
  }

  const navigation = getSeriesNavigation(seriesSlug, chapterSlug);

  const meta = (
    <>
      <span aria-hidden="true">·</span>
      <Link
        href={`/series/${encodeURIComponent(chapter.seriesSlug)}`}
        className="transition-colors hover:text-accent"
      >
        连载 · {chapter.seriesTitle}
      </Link>
      {navigation && (
        <>
          <span aria-hidden="true">·</span>
          <span>
            第 {navigation.position} / {navigation.total} 章
          </span>
        </>
      )}
    </>
  );

  const footer = (
    <nav
      aria-label="章节导航"
      className="mt-10 border-t border-line pt-6 text-[0.82rem]"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {navigation?.prev ? (
          <Link
            href={`/series/${encodeURIComponent(chapter.seriesSlug)}/${encodeURIComponent(navigation.prev.slug)}`}
            className="group min-w-0"
          >
            <span className="text-[0.68rem] text-faint">上一章</span>
            <span className="mt-1 block truncate leading-6 text-ink transition-colors group-hover:text-accent">
              {navigation.prev.title}
            </span>
          </Link>
        ) : (
          <span aria-hidden="true" />
        )}

        {navigation?.next ? (
          <Link
            href={`/series/${encodeURIComponent(chapter.seriesSlug)}/${encodeURIComponent(navigation.next.slug)}`}
            className="group min-w-0 sm:text-right"
          >
            <span className="text-[0.68rem] text-faint">下一章</span>
            <span className="mt-1 block truncate leading-6 text-ink transition-colors group-hover:text-accent">
              {navigation.next.title}
            </span>
          </Link>
        ) : (
          <span aria-hidden="true" />
        )}
      </div>

      <div className="mt-6">
        <Link
          href={`/series/${encodeURIComponent(chapter.seriesSlug)}`}
          className="text-[0.78rem] text-muted transition-colors hover:text-ink"
        >
          ← 返回《{chapter.seriesTitle}》目录
        </Link>
      </div>
    </nav>
  );

  return (
    <ArticleView
      title={chapter.title}
      date={chapter.date}
      description={chapter.description}
      readingTime={chapter.readingTime}
      tags={chapter.tags}
      html={chapter.html}
      toc={chapter.toc}
      meta={meta}
      footer={footer}
    />
  );
}
