import { z } from "zod";
import { places } from "@/data/places";
import { toJson } from "@/domain/describe";
import { findPlaces, querySchema } from "@/domain/find";
import { inThrees } from "@/domain/threes";
import { agentHeaders } from "@/data/headers";

export function GET(request: Request) {
  const query = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!query.success) {
    return Response.json({ error: z.prettifyError(query.error) }, { status: 400, headers: agentHeaders });
  }
  const found = inThrees(findPlaces(places, query.data)).flat().map(toJson);
  return Response.json({ count: found.length, places: found }, { headers: agentHeaders });
}
