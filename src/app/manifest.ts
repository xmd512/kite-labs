import type { MetadataRoute } from "next";
import { MOOD_LABEL } from "@/domain/describe";
import { MOODS } from "@/domain/place";
import { tonightPath } from "@/domain/paths";
import { SKY } from "@/light/skies";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Kite",
    short_name: "Kite",
    description: "Three good places to be in person in Austin tonight, and what each one says about phones.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: SKY.dusk.field,
    theme_color: SKY.dusk.field,
    categories: ["lifestyle", "travel"],
    icons: [
      { src: "/icons/192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Press and hold the icon to skip the question.
    shortcuts: MOODS.slice(0, 4).map((mood) => ({ name: MOOD_LABEL[mood], url: tonightPath(mood, "any") })),
  };
}
