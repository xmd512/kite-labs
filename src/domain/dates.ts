/** "2026-12-28" becomes "December 28, 2026", whatever the server's time zone. */
export const longDate = (iso: string): string =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
