import type { Place } from "./place";
import { placeUrl } from "./describe";

const stamp = (date: Date) => date.toISOString().replace(/[-:]|\.\d+Z$/g, "");
const escape = (text: string) => text.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");

/** iCalendar lines are at most 75 bytes; longer ones continue after a space. */
function fold(line: string): string {
  const parts: string[] = [];
  let part = "";
  for (const char of line) {
    if (Buffer.byteLength(part + char) > (parts.length ? 74 : 75)) {
      parts.push(part);
      part = "";
    }
    part += char;
  }
  return [...parts, part].join("\r\n ");
}

/** `when` is a wall-clock time in Austin, as sent by <input type="datetime-local">. */
export function toCalendar(place: Place, when: string): string {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(when)) throw new RangeError("Not a date and time");
  const start = new Date(`${when}:00Z`); // UTC only as a calculator; the time zone is named below.
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const notes = [place.phone.summary, place.bring && `Bring: ${place.bring}`, placeUrl(place)].filter(Boolean).join("\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Kite//Austin//EN",
    "BEGIN:VEVENT",
    `UID:${place.slug}-${stamp(start)}@kite.xavier.engineering`,
    `DTSTAMP:${stamp(new Date())}Z`,
    `DTSTART;TZID=America/Chicago:${stamp(start)}`,
    `DTEND;TZID=America/Chicago:${stamp(end)}`,
    `SUMMARY:${escape(place.name)}`,
    `LOCATION:${escape(place.address)}`,
    `DESCRIPTION:${escape(notes)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}
