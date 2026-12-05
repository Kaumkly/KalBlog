import Link from "next/link";

import type { PostMeta } from "@/lib/posts";

export function PostList({ posts }: { posts: PostMeta[] }) {
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.slug} className="border-b border-line last:border-b-0">
          <Link
            href={`/posts/${encodeURIComponent(post.slug)}`}
            className="group grid gap-1 py-5 sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-5"
          >
            <time
              dateTime={post.date}
              className="pt-[0.3rem] text-[0.75rem] tabular-nums text-faint"
            >
              {post.date.slice(5)}
            </time>
            <div className="min-w-0">
              <h3 className="text-[1rem] font-medium leading-7 text-ink transition-colors group-hover:text-accent">
                {post.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-[0.85rem] leading-6 text-muted">
                {post.description}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
