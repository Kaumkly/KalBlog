import Link from "next/link";

import type { Moment } from "@/lib/moments";
import { site } from "@/lib/site";

export function MomentCard({
  moment,
  compact = false,
}: {
  moment: Moment;
  compact?: boolean;
}) {
  const dateTime = moment.time
    ? `${moment.date}T${moment.time}`
    : moment.date;

  return (
    <article
      id={compact ? undefined : moment.slug}
      className={
        compact
          ? undefined
          : "border-b border-line py-7 first:pt-0 last:border-b-0"
      }
    >
      <div className="flex gap-3">
        <img
          src={site.avatar}
          alt=""
          width={compact ? 26 : 34}
          height={compact ? 26 : 34}
          loading="lazy"
          decoding="async"
          className={`shrink-0 rounded-full border border-line object-cover ${
            compact ? "h-[26px] w-[26px]" : "h-[34px] w-[34px]"
          }`}
        />

        <div className="min-w-0 flex-1">
          <div
            className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 ${
              compact ? "text-[0.7rem]" : "text-[0.72rem]"
            }`}
          >
            <span className="font-medium text-ink">{site.author}</span>
            <Link
              href={`/moments#${encodeURIComponent(moment.slug)}`}
              className="text-faint transition-colors hover:text-ink"
            >
              <time dateTime={dateTime} className="tabular-nums">
                {moment.date}
                {moment.time ? ` ${moment.time}` : ""}
              </time>
            </Link>
            {moment.pinned && (
              <span className="text-[0.65rem] text-accent">置顶</span>
            )}
          </div>

          <div
            className={`prose moment-prose ${
              compact ? "mt-1.5" : "mt-2"
            }`}
            dangerouslySetInnerHTML={{ __html: moment.html }}
          />

          {moment.tags.length > 0 && (
            <div
              className={`flex flex-wrap gap-y-1 text-muted ${
                compact
                  ? "mt-2 gap-x-2 text-[0.65rem]"
                  : "mt-4 gap-x-3 text-[0.72rem]"
              }`}
            >
              {moment.tags.map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
