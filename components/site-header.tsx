import Link from "next/link";

import { Search } from "@/components/search";

const navigation = [
  { href: "/", label: "文章" },
  { href: "/moments", label: "动态" },
  { href: "/series", label: "连载" },
  { href: "/tags", label: "标签" },
  { href: "/archive", label: "归档" },
  { href: "/friends", label: "友链" },
  { href: "/about", label: "关于" },
] as const;

export function SiteHeader() {
  return (
    <header className="mx-auto w-full max-w-[45rem] px-6 pt-10 sm:pt-14">
      <div className="flex items-baseline justify-between gap-5">
        <Link
          href="/"
          className="text-[0.95rem] font-medium tracking-[0.14em] text-ink"
        >
          KAL
        </Link>

        <nav
          aria-label="主导航"
          className="flex flex-wrap items-baseline justify-end gap-x-4 gap-y-1 text-[0.82rem] text-muted sm:gap-x-5"
        >
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
          <Search />
        </nav>
      </div>
    </header>
  );
}
