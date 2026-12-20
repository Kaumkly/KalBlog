import { getSearchDocuments } from "@/lib/posts";
import { getSeriesSearchDocuments } from "@/lib/series";

export const dynamic = "force-static";

export function GET() {
  return Response.json([
    ...getSearchDocuments(),
    ...getSeriesSearchDocuments(),
  ], {
    headers: {
      "Cache-Control": "public, max-age=3600",
    },
  });
}
