import { z } from "zod";
import { ACCESS, CATEGORIES, MOODS, type PhoneLevel, type Place } from "./place";

export const PHONE_FILTERS = ["any", "discouraged", "somewhere", "fully"] as const;
export type PhoneFilter = (typeof PHONE_FILTERS)[number];

/** "Not stated" is absent on purpose: silence is not a phone rule. */
const PASSES: Record<Exclude<PhoneFilter, "any">, readonly PhoneLevel[]> = {
  discouraged: ["phone_free", "phone_free_zones", "discouraged"],
  somewhere: ["phone_free", "phone_free_zones"],
  fully: ["phone_free"],
};

/** Shared by the JSON API and the MCP server. */
export const querySchema = z.strictObject({
  mood: z.enum(MOODS).optional().describe("What the person is after"),
  category: z.enum(CATEGORIES).optional(),
  phone: z
    .enum(PHONE_FILTERS)
    .optional()
    .describe(
      "Minimum phone rule. fully: not allowed in the main space. somewhere: also places with phone-free areas. discouraged: also places that ask you to put it away. any: everything, including places that state no policy.",
    ),
  access: z.enum(ACCESS).optional().describe("drop_in needs no membership"),
  // Not z.coerce: it turns "" and null into 0, which silently matches nothing.
  maxPriceUsd: z
    .number()
    .nonnegative()
    .or(z.string().regex(/^\d+(\.\d+)?$/).transform(Number))
    .optional()
    .describe("Highest price for one visit. Leaves out places whose visit price is unconfirmed."),
  includeUnopened: z.stringbool().or(z.boolean()).optional().describe("Also return places that have not opened yet"),
});
export type Query = z.infer<typeof querySchema>;

export function findPlaces(places: readonly Place[], query: Query): Place[] {
  const { mood, category, phone = "any", access, maxPriceUsd, includeUnopened } = query;
  return places.filter(
    (place) =>
      (place.status === "open" || (place.status === "opening" && includeUnopened === true)) &&
      (!mood || place.moods.includes(mood)) &&
      (!category || place.category === category) &&
      (!access || place.access === access) &&
      (phone === "any" || PASSES[phone].includes(place.phone.level)) &&
      (maxPriceUsd === undefined || (place.visitPriceUsd !== null && place.visitPriceUsd <= maxPriceUsd)),
  );
}
