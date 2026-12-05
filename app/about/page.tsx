import type { Metadata } from "next";

import { ogImage } from "@/lib/og";
import { getAbout } from "@/lib/posts";

export const metadata: Metadata = {
  title: "关于",
  alternates: { canonical: "/about" },
  openGraph: { url: "/about", images: [ogImage] },
};

export default async function AboutPage() {
  const { html } = await getAbout();

  return (
    <div className="mx-auto w-full max-w-[45rem] px-6 pt-12 sm:pt-16">
      <header>
        <h1 className="text-[1.4rem] font-medium tracking-[-0.01em]">关于</h1>
      </header>

      <div
        className="prose mt-8"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
