import { ImageResponse } from "next/og";

import { site } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#fbfaf8",
        color: "#1f1f1f",
        padding: "72px 80px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div
          style={{
            width: 9,
            height: 9,
            borderRadius: 9999,
            backgroundColor: "#1f1f1f",
          }}
        />
        <div style={{ fontSize: 24, letterSpacing: 10 }}>KAL</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div style={{ width: 56, height: 1, backgroundColor: "#d9d4cc" }} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 46, lineHeight: 1.45 }}>
            My love shines, dims, and flickers.
          </div>
          <div style={{ fontSize: 46, lineHeight: 1.45 }}>
            Does that make me a star?
          </div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 20,
          color: "#6f6b66",
        }}
      >
        <span>Writing, quietly.</span>
        <span>{site.url.replace(/^https?:\/\//, "")}</span>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
    },
  );
}
