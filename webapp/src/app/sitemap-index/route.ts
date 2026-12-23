import { listShardIds } from "@/app/sitemap";

/**
 * Next.js reserves `/sitemap.xml` for its metadata file convention. When
 * `sitemap.ts` uses `generateSitemaps`, only the shard URLs
 * (`/sitemap/{id}.xml`) get served — the root `/sitemap.xml` returns 404 and
 * cannot be reclaimed by a route handler at `app/sitemap.xml/route.ts`.
 *
 * This handler lives at `/sitemap-index` instead; the proxy middleware
 * (see `withSitemapIndexRewrite`) rewrites `/sitemap.xml` to here so bots
 * hitting the standard entry point get the shard index they expect.
 *
 * Shard list comes from the same `listShardIds` the shards themselves
 * use — `<sitemap>` entries can therefore never drift out of sync with what
 * `/sitemap/{id}.xml` actually serves.
 */

const BASE_URL = process.env.gd_public_base_url ?? "https://www.govdata.de";

// Not prerendered: a build without backend must not freeze a one-shard index.
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const shards = await listShardIds();
  const entries = shards
    .map(
      ({ id }: { id: number }) =>
        `  <sitemap><loc>${BASE_URL}/sitemap/${id}.xml</loc></sitemap>`,
    )
    .join("\n");

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</sitemapindex>
`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
