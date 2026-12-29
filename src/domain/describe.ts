import type { Access, Category, Mood, PhoneLevel, Place } from "./place";

export const SITE = "https://kite.xavier.engineering";

export const PHONE_LABEL: Record<PhoneLevel, string> = {
  phone_free: "Phone-free",
  phone_free_zones: "Phone-free in places",
  discouraged: "Better without it",
  allowed: "Phones allowed",
  not_stated: "No phone rule found",
};

export const ACCESS_LABEL: Record<Access, string> = {
  drop_in: "No membership needed",
  members: "Members only",
  invite: "By application",
};

export const CATEGORY_LABEL: Record<Category, string> = {
  bathhouse: "Bathhouse",
  sauna: "Sauna and plunge",
  recovery: "Recovery club",
  padel: "Padel club",
  coworking: "Coworking",
  members_club: "Members’ club",
  bar: "Bar",
  swimming: "Swimming",
};

export const MOOD_LABEL: Record<Mood, string> = {
  heat: "Heat",
  quiet: "Quiet",
  move: "Movement",
  work: "Work",
  company: "Company",
};

const SCHEMA_TYPE: Record<Category, string> = {
  bathhouse: "DaySpa",
  sauna: "DaySpa",
  recovery: "HealthClub",
  padel: "SportsActivityLocation",
  coworking: "LocalBusiness",
  members_club: "LocalBusiness",
  bar: "BarOrPub",
  swimming: "PublicSwimmingPool",
};

export const placeUrl = (place: Place): string => `${SITE}/austin/${place.slug}`;

const dollars = (amount: number) => `$${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;

export const costLine = (place: Place): string => {
  if (place.visitPriceUsd !== null) return `From ${dollars(place.visitPriceUsd)} a visit`;
  const first = place.prices[0];
  return first ? `${first.what}: ${first.cost}` : "Price not confirmed";
};

export function unconfirmed(place: Place): string[] {
  const missing: string[] = [];
  if (place.access === "drop_in" && place.visitPriceUsd === null) missing.push("price of a single visit");
  if (place.access !== "drop_in" && place.prices.length === 0) missing.push("cost of membership");
  if (place.hours === null) missing.push("opening hours");
  if (place.age === null) missing.push("age limit");
  if (place.bring === null) missing.push("what to bring");
  if (place.phone.level === "not_stated") missing.push("phone rule");
  return missing;
}

export function toJson(place: Place) {
  return { ...place, url: placeUrl(place), phone: { ...place.phone, label: PHONE_LABEL[place.phone.level] } };
}

export function toMarkdown(place: Place): string {
  const { phone } = place;
  const missing = unconfirmed(place);
  const lines = [
    `# ${place.name}`,
    "",
    place.line,
    "",
    ...(place.status === "opening" ? ["**Not open yet.**", ""] : []),
    ...(place.status === "closed" ? ["**This place has closed.**", ""] : []),
    place.about,
    "",
    `- Kind: ${CATEGORY_LABEL[place.category]}`,
    `- Good for: ${place.suits}`,
    `- Address: ${place.address}`,
    `- Getting in: ${ACCESS_LABEL[place.access]}`,
    ...(place.hours ? [`- Hours: ${place.hours}`] : []),
    ...(place.age ? [`- Age: ${place.age}`] : []),
    ...(place.bring ? [`- Bring: ${place.bring}`] : []),
    `- Website: ${place.websiteUrl}`,
    ...(place.bookingUrl ? [`- Book: ${place.bookingUrl}`] : []),
    "",
    `## Phones: ${PHONE_LABEL[phone.level]}`,
    "",
    phone.summary,
    ...(phone.quote
      ? ["", `> ${phone.quote}`, "", `Said by ${phone.saidBy ?? place.name}: ${phone.sourceUrl}`]
      : []),
    ...(phone.photos ? ["", `Photos: ${phone.photos}`] : []),
    ...(place.prices.length ? ["", "## Prices", "", ...place.prices.map((p) => `- ${p.what}: ${p.cost}`)] : []),
    ...(missing.length ? ["", `We could not confirm: ${missing.join(", ")}.`] : []),
    "",
    "## Sources",
    "",
    ...place.sources.map((s) => `- [${s.label}](${s.url})`),
    "",
    `Checked ${place.checkedAt}. ${placeUrl(place)}`,
    "",
  ];
  return lines.join("\n");
}

export function toJsonLd(place: Place) {
  return {
    "@context": "https://schema.org",
    "@type": SCHEMA_TYPE[place.category],
    name: place.name,
    description: place.line,
    url: place.websiteUrl,
    address: place.address,
    publicAccess: place.access === "drop_in",
    amenityFeature: {
      "@type": "LocationFeatureSpecification",
      name: "Phone policy",
      value: PHONE_LABEL[place.phone.level],
    },
    mainEntityOfPage: placeUrl(place),
  };
}
