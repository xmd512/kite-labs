import { markdownHeaders } from "@/data/headers";
import { getPlace } from "@/data/places";
import { toMarkdown } from "@/domain/describe";

/** Reached through the rewrites in next.config.ts. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const place = getPlace((await params).slug);
  if (!place) return new Response("No such place. See /llms.txt.\n", { status: 404, headers: markdownHeaders });
  return new Response(toMarkdown(place), { headers: markdownHeaders });
}
