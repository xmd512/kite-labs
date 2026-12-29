import type { NextConfig } from "next";

const wantsMarkdown = [{ type: "header" as const, key: "accept", value: "(.*)text/markdown(.*)" }];

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Places are read from disk, so the files must ship with the functions.
  outputFileTracingIncludes: { "/**": ["./content/**/*.json"] },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/austin/:slug.md", destination: "/md/:slug" },
        { source: "/austin/:slug", has: wantsMarkdown, destination: "/md/:slug" },
        { source: "/:page(austin)?", has: wantsMarkdown, destination: "/llms.txt" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Vary", value: "Accept" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      {
        // The same for everyone until the next deployment, which clears this cache.
        source: "/tonight/:mood",
        headers: [{ key: "Vercel-CDN-Cache-Control", value: "max-age=86400" }],
      },
    ];
  },
};

export default config;
