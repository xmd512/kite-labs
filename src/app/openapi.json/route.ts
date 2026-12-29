import { z } from "zod";
import { agentHeaders } from "@/data/headers";
import { SITE } from "@/domain/describe";
import { querySchema } from "@/domain/find";
import { placeSchema } from "@/domain/place";

export const dynamic = "force-static";

export function GET() {
  const query = z.toJSONSchema(querySchema, { io: "input" });
  const place = z.toJSONSchema(placeSchema);
  const json = (schema: object) => ({ content: { "application/json": { schema } } });
  return Response.json(
    {
      openapi: "3.1.0",
      info: {
        title: "Kite",
        version: "1.0.0",
        description: "In-person places in Austin and their phone rules. A null value means we could not confirm it.",
      },
      servers: [{ url: SITE }],
      paths: {
        "/api/places": {
          get: {
            operationId: "findPlaces",
            summary: "Find places",
            parameters: Object.entries(query.properties ?? {}).map(([name, schema]) => ({ name, in: "query", schema })),
            responses: {
              200: {
                description: "Matching places, clearest phone rule first",
                ...json({ type: "object", properties: { count: { type: "integer" }, places: { type: "array", items: place } } }),
              },
              400: { description: "A filter was not understood" },
            },
          },
        },
        "/api/places/{slug}": {
          get: {
            operationId: "getPlace",
            summary: "One place",
            parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }],
            responses: { 200: { description: "The place", ...json(place) }, 404: { description: "No such place" } },
          },
        },
      },
    },
    { headers: agentHeaders },
  );
}
