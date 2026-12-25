import type { Metadata } from "next";

import { MomentCard } from "@/components/moment-card";
import { ogImage } from "@/lib/og";
import { getAllMoments } from "@/lib/moments";

export const metadata: Metadata = {
  title: "动态",
  description: "一些短小的记录和日常碎片。",
  alternates: { canonical: "/moments" },
  openGraph: { url: "/moments", images: [ogImage] },
};

export default async function MomentsPage() {
  const moments = await getAllMoments();

  return (
    <div className="mx-auto w-full max-w-[45rem] px-6 pt-12 sm:pt-16">
      <header>
        <h1 className="text-[1.4rem] font-medium tracking-[-0.01em]">动态</h1>
        <p className="mt-2 text-[0.78rem] text-faint">
          共 {moments.length} 条
        </p>
      </header>

      <div className="mt-10">
        {moments.length === 0 ? (
          <p className="text-sm text-muted">还没有动态。</p>
        ) : (
          <div>
            {moments.map((moment) => (
              <MomentCard key={moment.slug} moment={moment} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
