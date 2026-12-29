import { type Place, placeSchema } from "@kite/domain/place";

// Metro packs every place into the app, so nothing here needs a signal.
const files = require.context("../../content/austin", false, /\.json$/);

export const places: readonly Place[] = files
  .keys()
  .sort()
  .map((file: string) => placeSchema.parse(files(file)));

export const getPlace = (slug: string): Place | undefined => places.find((place) => place.slug === slug);
