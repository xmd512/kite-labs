import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type Place, placeSchema } from "@/domain/place";

const DIR = join(process.cwd(), "content", "austin");

function load(file: string): Place {
  const result = placeSchema.safeParse(JSON.parse(readFileSync(join(DIR, file), "utf8")));
  if (!result.success) throw new Error(`content/austin/${file}: ${result.error.message}`);
  return result.data;
}

/** Every checked record, in file order. A bad file fails the build. */
export const places: readonly Place[] = readdirSync(DIR)
  .filter((file) => file.endsWith(".json"))
  .sort()
  .map(load);

export const getPlace = (slug: string): Place | undefined => places.find((place) => place.slug === slug);
