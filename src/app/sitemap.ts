import type { MetadataRoute } from "next";
import { places } from "@/data/places";
import { placeUrl, SITE } from "@/domain/describe";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["", "/austin", "/pass", "/about", "/agents", "/install"].map((path) => ({ url: `${SITE}${path}` })),
    ...places.map((place) => ({ url: placeUrl(place), lastModified: place.checkedAt })),
  ];
}
