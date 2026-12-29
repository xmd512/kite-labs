import { places } from "@/data/places";
import { offlinePaths } from "@/domain/paths";

// Built once per deployment, so the version changes exactly when the pages can.
export const dynamic = "force-static";

export function GET() {
  return Response.json({ version: Date.now().toString(36), pages: offlinePaths(places) });
}
