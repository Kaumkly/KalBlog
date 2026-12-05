import { site } from "@/lib/site";

const iconClassName = "h-[15px] w-[15px]";

function XIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={iconClassName}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={iconClassName}
    >
      <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.41-5.25 5.69.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
    </svg>
  );
}

function BilibiliIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={iconClassName}
    >
      <rect x="3" y="7" width="18" height="12" rx="3.5" />
      <path d="M7.5 3.5 10 6.5M16.5 3.5 14 6.5" />
      <path d="M9 11.5v1.5M15 11.5v1.5" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={iconClassName}
    >
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </svg>
  );
}

const iconLinkClassName =
  "inline-flex h-6 w-6 items-center justify-center text-muted transition-colors hover:text-ink";

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-24 w-full max-w-[45rem] px-6 pb-10">
      <div className="flex items-center justify-between border-t border-line pt-5 text-[0.7rem] text-faint">
        <p>
          © {new Date().getFullYear()} {site.author}
        </p>

        <div className="flex items-center gap-2">
          <a
            href={site.links.x}
            target="_blank"
            rel="me noopener noreferrer"
            aria-label="X"
            title="X"
            className={iconLinkClassName}
          >
            <XIcon />
          </a>
          <a
            href={site.links.github}
            target="_blank"
            rel="me noopener noreferrer"
            aria-label="GitHub"
            title="GitHub"
            className={iconLinkClassName}
          >
            <GitHubIcon />
          </a>
          <a
            href={site.links.bilibili}
            target="_blank"
            rel="me noopener noreferrer"
            aria-label="Bilibili"
            title="Bilibili"
            className={iconLinkClassName}
          >
            <BilibiliIcon />
          </a>
          <a
            href={`mailto:${site.links.email}`}
            aria-label="邮箱"
            title="邮箱"
            className={iconLinkClassName}
          >
            <MailIcon />
          </a>
        </div>
      </div>
    </footer>
  );
}
