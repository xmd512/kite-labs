import type { Mood } from "../domain/place";

/** The skies in globals.css, for the places that can't read CSS: browser bars, share images, the app manifest. */
export const SKY: Record<Mood | "dusk", { field: string; core: string }> = {
  dusk: { field: "#a9bfe6", core: "#ff9c5b" },
  heat: { field: "#ff7b3a", core: "#ffc24d" },
  quiet: { field: "#a8c4b4", core: "#e6f0d8" },
  move: { field: "#6fa0ff", core: "#d8ff5e" },
  work: { field: "#ffc93c", core: "#fff1b8" },
  company: { field: "#ff8da1", core: "#ffd0a8" },
};
