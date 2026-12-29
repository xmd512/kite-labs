import { findPlaces, PHONE_FILTERS, type PhoneFilter } from "./find";
import { MOODS, type Mood, type Place } from "./place";
import { inThrees } from "./threes";

export const tonightPath = (mood: Mood, phone: PhoneFilter, set = 1): string =>
  `/tonight/${mood}?phone=${phone}${set > 1 ? `&set=${set}` : ""}`;

/** Every page a phone needs to keep Kite working with no signal. */
export function offlinePaths(places: readonly Place[]): string[] {
  const evenings = MOODS.flatMap((mood) =>
    PHONE_FILTERS.flatMap((phone) => {
      const sets = inThrees(findPlaces([...places], { mood, phone })).length;
      // One more than there are, for the page that says the list has ended.
      return Array.from({ length: sets + 1 }, (_, i) => tonightPath(mood, phone, i + 1));
    }),
  );
  const visits = places.flatMap(({ slug, status }) =>
    status === "open" ? [`/austin/${slug}`, `/austin/${slug}/go`] : [`/austin/${slug}`],
  );
  return ["/", "/offline", "/austin", "/about", "/agents", "/pass", "/install", ...evenings, ...visits];
}
