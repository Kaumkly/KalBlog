import type { Metadata } from "next";

import { FriendAvatar } from "@/components/friend-avatar";
import { getFriends, type Friend } from "@/lib/friends";
import { ogImage } from "@/lib/og";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "友链",
  description: "一些朋友的博客，和一些常去的地方。",
  alternates: { canonical: "/friends" },
  openGraph: {
    url: "/friends",
    images: [ogImage],
  },
};

function getHostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function FriendRow({ friend }: { friend: Friend }) {
  return (
    <li className="border-b border-line last:border-b-0">
      <a
        href={friend.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex gap-4 py-5"
      >
        <FriendAvatar src={friend.avatar} name={friend.name} />

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-4">
            <span className="truncate text-[0.95rem] text-ink transition-colors group-hover:text-accent">
              {friend.name}
            </span>
            <span className="shrink-0 text-[0.68rem] text-faint">
              {getHostname(friend.url)}
            </span>
          </div>

          {friend.description && (
            <p className="mt-1 line-clamp-2 text-[0.85rem] leading-6 text-muted">
              {friend.description}
            </p>
          )}
        </div>
      </a>
    </li>
  );
}

function EmptyState() {
  return (
    <div className="mt-10 border-t border-line pt-8">
      <p className="text-[0.9rem] leading-7 text-muted">
        友链正在慢慢收集。
      </p>
    </div>
  );
}

function ApplySection() {
  return (
    <section className="mt-16 border-t border-line pt-8">
      <h2 className="text-[0.85rem] font-medium text-ink">申请友链</h2>

      <p className="mt-3 text-[0.8rem] leading-7 text-muted">
        欢迎交换友链。请先添加本站，然后写信告诉我你的站点名称、地址和一句话介绍。
      </p>

      <a
        href={`mailto:${site.links.email}`}
        className="mt-3 inline-block text-[0.8rem] text-ink underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
      >
        {site.links.email}
      </a>

      <details className="group mt-6 border-t border-line pt-4">
        <summary className="flex cursor-pointer list-none items-center justify-between text-[0.78rem] text-muted [&::-webkit-details-marker]:hidden">
          <span>本站信息</span>
          <span
            aria-hidden="true"
            className="text-faint transition-transform duration-150 group-open:rotate-45"
          >
            +
          </span>
        </summary>

        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-[0.75rem] leading-6">
          <dt className="text-faint">名称</dt>
          <dd className="text-ink">{site.name}</dd>

          <dt className="text-faint">地址</dt>
          <dd className="break-all font-mono text-[0.72rem] text-ink">
            {site.url}
          </dd>

          <dt className="text-faint">头像</dt>
          <dd className="break-all font-mono text-[0.72rem] text-ink">
            {site.url}/icon.jpg
          </dd>

          <dt className="text-faint">描述</dt>
          <dd className="text-ink">{site.description}</dd>
        </dl>
      </details>
    </section>
  );
}

export default function FriendsPage() {
  const friends = getFriends();

  return (
    <div className="mx-auto w-full max-w-[45rem] px-6 pt-12 sm:pt-16">
      <header>
        <h1 className="text-[1.4rem] font-medium tracking-[-0.01em]">友链</h1>
        <p className="mt-2 text-[0.78rem] text-faint">
          一些朋友的博客，和一些常去的地方。
        </p>
      </header>

      {friends.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="mt-10">
          {friends.map((friend) => (
            <FriendRow key={friend.url} friend={friend} />
          ))}
        </ul>
      )}

      <ApplySection />
    </div>
  );
}
