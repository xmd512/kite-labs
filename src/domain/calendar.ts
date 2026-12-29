import type { Place } from "./place";
import { placeUrl } from "./describe";

const stamp = (date: Date) => date.toISOString().replace(/[-:]|\.\d+Z$/g, "");
const escape = (text: string) => text.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");

/** The format requires every TZID to be defined in the file. These are the US rules since 2007. */
const AUSTIN_TIME = [
  "BEGIN:VTIMEZONE",
  "TZID:America/Chicago",
  "BEGIN:DAYLIGHT",
  "DTSTART:20070311T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
  "TZOFFSETFROM:-0600",
  "TZOFFSETTO:-0500",
  "TZNAME:CDT",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "DTSTART:20071104T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
  "TZOFFSETFROM:-0500",
  "TZOFFSETTO:-0600",
  "TZNAME:CST",
  "END:STANDARD",
  "END:VTIMEZONE",
];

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
    ...AUSTIN_TIME,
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
