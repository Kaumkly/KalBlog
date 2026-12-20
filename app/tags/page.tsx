import type { Metadata } from "next";
import Link from "next/link";

import { getAllTags } from "@/lib/articles";
import { ogImage } from "@/lib/og";

export const metadata: Metadata = {
  title: "标签",
  alternates: { canonical: "/tags" },
  openGraph: { url: "/tags", images: [ogImage] },
};

export default function TagsPage() {
  const tags = getAllTags();

  return (
    <div className="mx-auto w-full max-w-[45rem] px-6 pt-12 sm:pt-16">
      <header>
        <h1 className="text-[1.4rem] font-medium tracking-[-0.01em]">标签</h1>
        <p className="mt-2 text-[0.78rem] text-faint">共 {tags.length} 个</p>
      </header>

      {tags.length === 0 ? (
        <p className="mt-10 text-sm text-muted">还没有标签。</p>
      ) : (
        <ul className="mt-10">
          {tags.map(({ tag, count }) => (
            <li key={tag} className="border-b border-line last:border-b-0">
              <Link
                href={`/tags/${encodeURIComponent(tag)}`}
                className="group flex items-baseline justify-between gap-4 py-4"
              >
                <span className="text-[0.95rem] text-ink transition-colors group-hover:text-accent">
                  #{tag}
                </span>
                <span className="shrink-0 text-[0.7rem] tabular-nums text-faint">
                  {count} 篇
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
