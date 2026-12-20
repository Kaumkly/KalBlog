import Link from "next/link";
import type { ReactNode } from "react";

import { TableOfContents } from "@/components/table-of-contents";
import type { TocHeading } from "@/lib/markdown";

type ArticleViewProps = {
  title: string;
  date: string;
  description: string;
  readingTime: number;
  tags: string[];
  html: string;
  toc: TocHeading[];
  meta?: ReactNode;
  footer?: ReactNode;
  linkTags?: boolean;
};

export function ArticleView({
  title,
  date,
  description,
  readingTime,
  tags,
  html,
  toc,
  meta,
  footer,
  linkTags = true,
}: ArticleViewProps) {
  return (
    <div className="mx-auto w-full max-w-[74rem] px-6 xl:grid xl:grid-cols-[12rem_minmax(0,42rem)_12rem] xl:gap-10">
      <div aria-hidden="true" className="hidden xl:block" />

      <article className="mx-auto w-full max-w-[42rem] pt-12 sm:pt-16 xl:mx-0 xl:max-w-none">
        <header>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.72rem] text-faint">
            <time dateTime={date} className="tabular-nums">
              {date}
            </time>
            <span aria-hidden="true">·</span>
            <span>{readingTime} 分钟阅读</span>
            {meta}
          </div>
          <h1 className="mt-4 text-balance text-[1.7rem] font-medium leading-[1.45] tracking-[-0.01em] sm:text-[1.9rem]">
            {title}
          </h1>
          <p className="mt-4 text-pretty text-[0.9rem] leading-7 text-muted">
            {description}
          </p>
        </header>

        <details className="mt-8 border-y border-line py-3 xl:hidden">
          <summary className="cursor-pointer list-none text-[0.78rem] text-muted [&::-webkit-details-marker]:hidden">
            目录
          </summary>
          <div className="mt-3">
            <TableOfContents headings={toc} />
          </div>
        </details>

        <div
          className="prose mt-10"
          dangerouslySetInnerHTML={{ __html: html }}
        />

        {tags.length > 0 && (
          <div className="mt-12 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-5 text-[0.75rem] text-muted">
            {tags.map((tag) =>
              linkTags ? (
                <Link
                  key={tag}
                  href={`/tags/${encodeURIComponent(tag)}`}
                  className="transition-colors hover:text-accent"
                >
                  #{tag}
                </Link>
              ) : (
                <span key={tag}>#{tag}</span>
              ),
            )}
          </div>
        )}

        {footer}
      </article>

      <aside className="hidden xl:block">
        <div className="pt-16">
          <div className="sticky top-12 max-h-[calc(100vh-8rem)] overflow-y-auto pr-1">
            <p className="mb-3 text-[0.68rem] tracking-[0.18em] text-faint">
              目录
            </p>
            <TableOfContents headings={toc} />
          </div>
        </div>
      </aside>
    </div>
  );
}
