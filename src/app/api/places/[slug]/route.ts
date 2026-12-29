import { agentHeaders } from "@/data/headers";
import { getPlace } from "@/data/places";
import { toJson } from "@/domain/describe";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const place = getPlace((await params).slug);
  if (!place) return Response.json({ error: "No such place. See /api/places." }, { status: 404, headers: agentHeaders });
  return Response.json(toJson(place), { headers: agentHeaders });
}
