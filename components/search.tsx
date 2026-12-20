"use client";

import Fuse from "fuse.js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import type { SearchDocument } from "@/lib/search";

export function Search() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [documents, setDocuments] = useState<SearchDocument[] | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const fuse = useMemo(() => {
    if (!documents) {
      return null;
    }

    return new Fuse(documents, {
      keys: [
        { name: "title", weight: 0.5 },
        { name: "description", weight: 0.25 },
        { name: "tags", weight: 0.15 },
        { name: "seriesTitle", weight: 0.1 },
        { name: "body", weight: 0.1 },
      ],
      threshold: 0.36,
      ignoreLocation: true,
      minMatchCharLength: 1,
    });
  }, [documents]);

  const results = useMemo(() => {
    if (!documents) {
      return [];
    }

    const keyword = query.trim();
    if (!keyword) {
      return documents.slice(0, 5);
    }

    return fuse?.search(keyword, { limit: 8 }).map((result) => result.item) ?? [];
  }, [documents, fuse, query]);

  const openDialog = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) {
      return;
    }

    dialog.showModal();
    setOpen(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  const closeDialog = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialogRef.current?.open) {
          closeDialog();
        } else {
          openDialog();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeDialog, openDialog]);

  useEffect(() => {
    if (!open || documents) {
      return;
    }

    let cancelled = false;

    fetch("/search-index.json")
      .then((response) => response.json() as Promise<SearchDocument[]>)
      .then((data) => {
        if (!cancelled) {
          setDocuments(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDocuments([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [documents, open]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) =>
        results.length === 0 ? 0 : Math.min(index + 1, results.length - 1),
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    }

    if (event.key === "Enter") {
      const target = results[activeIndex];
      if (target) {
        event.preventDefault();
        closeDialog();
        router.push(target.url);
      }
    }
  };

  const loading = open && !documents;

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        className="inline-flex items-center gap-1.5 text-[0.82rem] text-muted transition-colors hover:text-ink"
        aria-label="打开搜索"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="h-3 w-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        >
          <circle cx="7" cy="7" r="4.5" />
          <path d="m10.5 10.5 3 3" strokeLinecap="round" />
        </svg>
        <span>搜索</span>
        <kbd className="hidden rounded border border-line px-1 text-[0.62rem] leading-4 text-faint sm:inline">
          ⌘K
        </kbd>
      </button>

      <dialog
        ref={dialogRef}
        aria-label="站内搜索"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            closeDialog();
          }
        }}
        className="m-auto w-[min(34rem,calc(100vw-2rem))] rounded-md border border-line bg-paper p-0 text-ink backdrop:bg-[#1f1f1f]/10"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5 shrink-0 text-faint"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          >
            <circle cx="7" cy="7" r="4.5" />
            <path d="m10.5 10.5 3 3" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            aria-label="搜索文章"
            placeholder="搜索文章…"
            className="h-12 w-full bg-transparent text-base text-ink outline-none placeholder:text-faint"
          />
          <kbd className="hidden shrink-0 text-[0.65rem] text-faint sm:block">
            esc
          </kbd>
        </div>

        <div className="max-h-[22rem] overflow-y-auto p-2">
          {loading && (
            <p className="px-3 py-3 text-[0.72rem] text-faint">正在读取索引…</p>
          )}

          {!loading && query.trim() === "" && results.length > 0 && (
            <p className="px-3 pb-1 pt-2 text-[0.68rem] tracking-[0.14em] text-faint">
              最近更新
            </p>
          )}

          {!loading &&
            results.map((document, index) => (
              <Link
                key={document.url}
                href={document.url}
                onClick={closeDialog}
                onMouseEnter={() => setActiveIndex(index)}
                className={`flex items-baseline justify-between gap-4 rounded px-3 py-2.5 transition-colors ${
                  index === activeIndex ? "bg-surface" : ""
                }`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-[0.88rem] text-ink">
                    {document.title}
                  </span>
                  {document.seriesTitle && (
                    <span className="mt-0.5 block truncate text-[0.65rem] text-faint">
                      {document.seriesTitle}
                      {document.chapterLabel
                        ? ` · ${document.chapterLabel}`
                        : ""}
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-[0.68rem] tabular-nums text-faint">
                  {document.date}
                </span>
              </Link>
            ))}

          {!loading && query.trim() !== "" && results.length === 0 && (
            <p className="px-3 py-3 text-[0.78rem] text-muted">
              没有找到相关文章。
            </p>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line px-4 py-2 text-[0.66rem] text-faint">
          <span>↑↓ 选择 · ↵ 打开</span>
          <span>esc 关闭</span>
        </div>
      </dialog>
    </>
  );
}
