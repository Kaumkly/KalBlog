import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-[45rem] flex-col items-start px-6 py-32 sm:py-40">
      <p className="text-[0.72rem] tracking-[0.18em] text-faint">404</p>
      <h1 className="mt-4 text-[1.4rem] font-medium tracking-[-0.01em]">
        这一页不存在
      </h1>
      <p className="mt-3 text-[0.9rem] leading-7 text-muted">
        也许它被移走了，或者从未写过。
      </p>
      <Link
        href="/"
        className="mt-8 text-[0.82rem] text-ink underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
      >
        回到首页
      </Link>
    </div>
  );
}
