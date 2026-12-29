import { PHONE_LEVELS, type Place } from "./place";

/**
 * Splits places into sets of three. The order is the whole ranking, and it is
 * public: clearest phone rule first, then name. Within a set we avoid repeating
 * a category while another one is still available.
 */
export function inThrees(places: readonly Place[]): Place[][] {
  const left = [...places].sort(
    (a, b) =>
      PHONE_LEVELS.indexOf(a.phone.level) - PHONE_LEVELS.indexOf(b.phone.level) || a.slug.localeCompare(b.slug, "en"),
  );
  const threes: Place[][] = [];
  while (left.length > 0) {
    const set: Place[] = [];
    while (set.length < 3 && left.length > 0) {
      const fresh = left.findIndex((p) => !set.some((s) => s.category === p.category));
      set.push(...left.splice(Math.max(fresh, 0), 1));
    }
    threes.push(set);
  }
  return threes;
}
