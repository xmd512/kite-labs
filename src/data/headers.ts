/** Public, read-only data: any origin may read it, and the CDN absorbs repeat traffic. */
export const agentHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
};

export const markdownHeaders = { ...agentHeaders, "Content-Type": "text/markdown; charset=utf-8" };
