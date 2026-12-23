import { NextResponse } from "next/server";

import { MiddlewareFactory } from "@/middlewares/types";

/**
 * Rewrites `/sitemap.xml` to `/sitemap-index`.
 *
 * Next.js's metadata file convention reserves `/sitemap.xml` for `sitemap.ts`
 * — but that file uses `generateSitemaps` and only serves the shard URLs
 * (`/sitemap/{id}.xml`); the root URL returns 404. Search engines and humans
 * both expect `/sitemap.xml` to work, so we rewrite it to the route handler
 * at `/sitemap-index` that emits the shard index XML.
 */
export const withSitemapIndexRewrite: MiddlewareFactory = async (request) => {
  if (request.nextUrl.pathname === "/sitemap.xml") {
    const url = request.nextUrl.clone();
    url.pathname = "/sitemap-index";
    return () => NextResponse.rewrite(url);
  }
};
