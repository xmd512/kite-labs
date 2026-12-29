import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { places, getPlace } from "@/data/places";
import { toJson, toMarkdown } from "@/domain/describe";
import { findPlaces, querySchema } from "@/domain/find";
import { inThrees } from "@/domain/threes";

const readOnly = { readOnlyHint: true, openWorldHint: false };

const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      "find_places",
      {
        title: "Find places in Austin",
        description:
          "Find in-person places in Austin, Texas (bathhouses, saunas, padel, coworking, rooftops, clubs) and their phone rules. Results come in sets of three: clearest phone rule first, but with kinds of place mixed within a set, so check each phone rule. Suggest at most three. A null value or 'not_stated' means unconfirmed, not allowed.",
        inputSchema: querySchema,
        annotations: readOnly,
      },
      async (query) => {
        const found = inThrees(findPlaces(places, query)).flat();
        const text = found.length
          ? found.map((p) => `${p.name} (${p.slug}): ${p.status === "opening" ? "Not open yet. " : ""}${p.line} Phones: ${p.phone.summary}`).join("\n")
          : "Nothing matches. Try a looser phone rule or no price limit.";
        return { content: [{ type: "text", text }], structuredContent: { places: found.map(toJson) } };
      },
    );
    server.registerTool(
      "get_place",
      {
        title: "Get one place",
        description: "Everything known about one place: prices, hours, what to bring, the quoted phone rule and sources.",
        inputSchema: z.object({ slug: z.string().describe("The slug returned by find_places") }),
        annotations: readOnly,
      },
      async ({ slug }) => {
        const place = getPlace(slug);
        if (!place) {
          return { isError: true, content: [{ type: "text", text: `No place called "${slug}". Use find_places first.` }] };
        }
        return { content: [{ type: "text", text: toMarkdown(place) }], structuredContent: toJson(place) };
      },
    );
  },
  { serverInfo: { name: "kite", version: "1.0.0" } },
);

export { handler as GET, handler as POST };
