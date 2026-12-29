import { markdownHeaders } from "@/data/headers";
import { places } from "@/data/places";
import { toGuide } from "@/domain/guide";

export const dynamic = "force-static";

export const GET = () => new Response(toGuide(places), { headers: markdownHeaders });
