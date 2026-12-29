import { getPlace } from "@/data/places";
import { toCalendar } from "@/domain/calendar";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const place = getPlace((await params).slug);
  if (!place) return new Response("No such place.", { status: 404 });
  try {
    const ics = toCalendar(place, new URL(request.url).searchParams.get("when") ?? "");
    return new Response(ics, {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `attachment; filename="${place.slug}.ics"`,
      },
    });
  } catch {
    return new Response("Choose a date and time, then try again.", { status: 400 });
  }
}
