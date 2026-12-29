import { z } from "zod";

export const MOODS = ["heat", "quiet", "move", "work", "company"] as const;
export const CATEGORIES = ["bathhouse", "sauna", "recovery", "padel", "coworking", "members_club", "bar", "swimming"] as const;
export const ACCESS = ["drop_in", "members", "invite"] as const;
export const PHONE_LEVELS = ["phone_free", "phone_free_zones", "discouraged", "allowed", "not_stated"] as const;

const date = z.iso.date();
const url = z.url({ protocol: /^https$/ });

const phoneSchema = z
  .strictObject({
    level: z.enum(PHONE_LEVELS),
    /** Our plain-words version, shown everywhere. */
    summary: z.string().min(1),
    /** The venue's (or named source's) exact words. */
    quote: z.string().min(1).optional(),
    /** Who said it, when it was not the venue itself. */
    saidBy: z.string().min(1).optional(),
    sourceUrl: url.optional(),
    photos: z.string().min(1).optional(),
    checkedAt: date,
  })
  .refine((p) => p.level === "not_stated" || (p.quote && p.sourceUrl), {
    error: "A phone level needs the exact quote and its source URL",
  });

/** `null` always means "we looked and could not confirm it". */
export const placeSchema = z.strictObject({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  category: z.enum(CATEGORIES),
  moods: z.array(z.enum(MOODS)).min(1),
  line: z.string().min(1).max(140),
  about: z.string().min(1),
  suits: z.string().min(1),
  status: z.enum(["open", "opening", "closed"]),
  neighbourhood: z.string().min(1),
  address: z.string().min(1),
  access: z.enum(ACCESS),
  /** Lowest confirmed price for one visit. */
  visitPriceUsd: z.number().nonnegative().nullable(),
  prices: z.array(z.strictObject({ what: z.string().min(1), cost: z.string().min(1) })),
  hours: z.string().nullable(),
  age: z.string().nullable(),
  bring: z.string().nullable(),
  websiteUrl: url,
  bookingUrl: url.nullable(),
  phone: phoneSchema,
  sources: z.array(z.strictObject({ label: z.string().min(1), url })).min(1),
  checkedAt: date,
});

export type Place = z.infer<typeof placeSchema>;
export type Mood = (typeof MOODS)[number];
export type Category = (typeof CATEGORIES)[number];
export type Access = (typeof ACCESS)[number];
export type PhoneLevel = (typeof PHONE_LEVELS)[number];
