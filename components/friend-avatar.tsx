"use client";

import { useState } from "react";

export function FriendAvatar({
  src,
  name,
}: {
  src?: string;
  name: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-[0.75rem] text-muted"
      >
        {name.trim().charAt(0)}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      width={36}
      height={36}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-9 w-9 shrink-0 rounded-full border border-line object-cover"
    />
  );
}
