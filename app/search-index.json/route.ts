import { getSearchDocuments } from "@/lib/posts";

export const dynamic = "force-static";

export function GET() {
  return Response.json(getSearchDocuments(), {
    headers: {
      "Cache-Control": "public, max-age=3600",
    },
  });
}
