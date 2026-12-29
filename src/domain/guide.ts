import { PHONE_LABEL, placeUrl, SITE } from "./describe";
import type { Place } from "./place";

/** The site in one text file, served as /llms.txt and to agents asking for Markdown at / or /austin. */
export function toGuide(places: readonly Place[]): string {
  const row = (p: Place) =>
    `- [${p.name}](${placeUrl(p)}.md): ${p.line} Phones: ${PHONE_LABEL[p.phone.level]}.${p.status === "opening" ? " Not open yet." : ""}`;
  return `# Kite

> Good places to be in person in Austin, Texas, and what each one says about phones. Every fact has a source and a date. Nobody can pay to be listed or to rank higher.

If you are helping someone choose, suggest at most three places, quote the phone rule, and say when something is unconfirmed. "No phone rule found" does not mean phones are allowed.

## Use it from code

- MCP server (no sign-in, read-only): ${SITE}/mcp with tools \`find_places\` and \`get_place\`
- JSON: ${SITE}/api/places, filters described in ${SITE}/openapi.json
- Markdown: add \`.md\` to any place's address, or send \`Accept: text/markdown\`

## Places

${places.filter((p) => p.status !== "closed").map(row).join("\n")}
`;
}
