import type { MetadataRoute } from "next";
import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";

import { authHeader, fetchTypo3Data } from "@/app/_lib/getData";
import { endpoints } from "@/configuration/endpoints";
import { logger } from "@/logger/logger";
import { findT3ContentElement } from "@/types/typeGuards";
import { SearchResults, UnknownSearchResultHit } from "@/types/types";

/**
 * The full name list is refetched at most once per day. 200k+ dataset names
 * mean an initial cold walk of ~100 backend calls; with `unstable_cache`
 * concurrent shard requests coalesce onto a single fetch, and Googlebot ends
 * up hitting the warmed cache for every follow-up shard. A day-old view is
 * fine for discovery — metadata changes are not time-critical for indexing.
 */
const CACHE_TTL_SECONDS = 86_400;

/**
 * Google's per-file limit is 50k URLs. 45k leaves headroom for future entry
 * types (blog posts, additional CMS slugs) that may join a shard later.
 */
const SHARD_SIZE = 45_000;

/**
 * Page size for the scroll-based walk of the search index. Larger pages mean
 * fewer round-trips (200k / 2000 ≈ 100 calls), but keep individual responses
 * small enough that a slow client does not time out.
 */
const PAGE_SIZE = 2_000;

/**
 * Hard cap per hit type to bound memory even if the scroll cursor never
 * terminates (bad state, backend loop). Chosen well above the current
 * 200k dataset estimate.
 */
const MAX_ENTRIES_PER_TYPE = 500_000;

const BASE_URL = process.env.gd_public_base_url ?? "https://www.govdata.de";

const log = logger("sitemap.ts");

type StaticRoute = {
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
};

const STATIC_ROUTES: StaticRoute[] = [
  { path: "/", priority: 1.0, changeFrequency: "daily" },
  { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
  { path: "/daten", priority: 0.7, changeFrequency: "monthly" },
  { path: "/datenschutz", priority: 0.3, changeFrequency: "yearly" },
  {
    path: "/erklaerung-zur-barrierefreiheit",
    priority: 0.3,
    changeFrequency: "yearly",
  },
  { path: "/erweitertesuche", priority: 0.7, changeFrequency: "monthly" },
  { path: "/impressum", priority: 0.3, changeFrequency: "yearly" },
  { path: "/informationen", priority: 0.5, changeFrequency: "monthly" },
  { path: "/kartensuche", priority: 0.7, changeFrequency: "monthly" },
  { path: "/kontakt", priority: 0.3, changeFrequency: "yearly" },
  { path: "/metadatenformular", priority: 0.3, changeFrequency: "monthly" },
  { path: "/metadatenqualitaet", priority: 0.5, changeFrequency: "monthly" },
  {
    path: "/metadatenqualitaet/qualitaetsmerkmale",
    priority: 0.5,
    changeFrequency: "monthly",
  },
  {
    path: "/metadatenqualitaet/top5",
    priority: 0.5,
    changeFrequency: "monthly",
  },
  { path: "/nutzungshinweise", priority: 0.3, changeFrequency: "monthly" },
  { path: "/sparql-assistent", priority: 0.5, changeFrequency: "monthly" },
  { path: "/suche", priority: 0.7, changeFrequency: "daily" },
];

/**
 * Throws instead of returning a partial/empty result on purpose: `unstable_cache`
 * does not cache rejections, so a backend outage surfaces as a 500 while the
 * previously deployed sitemap keeps being served. A silently empty list would
 * be cached for CACHE_TTL_SECONDS and tell Googlebot the site has no content.
 */
async function searchFetch(
  url: string,
): Promise<SearchResults<UnknownSearchResultHit>> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Authorization: authHeader },
    });
  } catch (error) {
    const message = `search fetch threw: ${error}`;
    log.error(message);
    throw new Error(message);
  }
  if (!response.ok) {
    const message = `search fetch failed: ${response.status} ${response.statusText}`;
    log.error(message);
    throw new Error(message);
  }
  return (await response.json()) as SearchResults<UnknownSearchResultHit>;
}

/**
 * Walks the search index for a given hit type via the scroll API and returns
 * every hit's `name` (used as the detail-page slug). Stops at
 * MAX_ENTRIES_PER_TYPE to keep memory bounded even if the cursor never signals
 * the end of the stream.
 */
async function fetchAllNames(type: "dataset" | "showcase"): Promise<string[]> {
  const initial = new URL(`${process.env.be_index_app2_url}/search/search`);
  initial.searchParams.set("type", type);
  initial.searchParams.set("numResults", String(PAGE_SIZE));
  initial.searchParams.set("sortType", "lastmodification");
  initial.searchParams.set("ascending", "false");

  const first = await searchFetch(initial.toString());

  const names: string[] = first.hits.map((hit) => hit.name).filter(Boolean);
  let scrollId = first.scrollId;
  let hasMore = first.moreNextHitsAvailable;

  while (hasMore && names.length < MAX_ENTRIES_PER_TYPE && scrollId) {
    const next = await searchFetch(
      `${process.env.be_index_app2_url}/search/scroll/${scrollId}`,
    );
    if (next.hits.length === 0) {
      break;
    }
    for (const hit of next.hits) {
      if (hit.name) {
        names.push(hit.name);
      }
    }
    scrollId = next.scrollId;
    hasMore = next.moreNextHitsAvailable;
  }

  if (hasMore && names.length >= MAX_ENTRIES_PER_TYPE) {
    log.warn(
      `sitemap: hit safety cap of ${MAX_ENTRIES_PER_TYPE} for type=${type}; further entries omitted`,
    );
  } else if (hasMore) {
    // Cursor gone while the backend still reports more hits: a truncated list
    // would be cached for a day and quietly drop URLs.
    throw new Error(
      `sitemap: backend reported more hits for type=${type} but sent no scroll cursor`,
    );
  }

  log.info(`sitemap: fetched ${names.length} names for type=${type}`);
  return names;
}

/**
 * Cached fetchers — the first shard request of the hour pays the walk cost;
 * every subsequent shard request that comes in while the cache is warm reads
 * from memory. Concurrent misses coalesce onto a single in-flight fetch.
 */
const getCachedDatasetNames = unstable_cache(
  () => fetchAllNames("dataset"),
  ["sitemap-dataset-names"],
  { revalidate: CACHE_TTL_SECONDS },
);

const getCachedShowcaseNames = unstable_cache(
  () => fetchAllNames("showcase"),
  ["sitemap-showcase-names"],
  { revalidate: CACHE_TTL_SECONDS },
);

/**
 * Shard layout:
 *   id 0                              → static routes
 *   id 1 .. datasetShards             → dataset slices of SHARD_SIZE
 *   id datasetShards + 1 ..           → showcase slices of SHARD_SIZE
 */
type Layout = {
  datasetShards: number;
  showcaseShards: number;
};

async function computeLayout(): Promise<Layout> {
  const [datasets, showcases] = await Promise.all([
    getCachedDatasetNames(),
    getCachedShowcaseNames(),
  ]);
  return {
    datasetShards: Math.max(1, Math.ceil(datasets.length / SHARD_SIZE)),
    showcaseShards: Math.max(1, Math.ceil(showcases.length / SHARD_SIZE)),
  };
}

export async function listShardIds(): Promise<{ id: number }[]> {
  const { datasetShards, showcaseShards } = await computeLayout();
  const total = 1 + datasetShards + showcaseShards;
  return Array.from({ length: total }, (_, id) => ({ id }));
}

/**
 * Build-time hook only. If the backend is down during the build, prerender
 * just the static shard instead of failing the build; the other shards are
 * rendered on demand (dynamicParams) and still throw while the backend is
 * down. The sitemap index must use `listShardIds`, which never falls back.
 */
export async function generateSitemaps(): Promise<{ id: number }[]> {
  try {
    return await listShardIds();
  } catch (error) {
    log.warn(
      `sitemap: backend unavailable, prerendering shard 0 only: ${error}`,
    );
    return [{ id: 0 }];
  }
}

/**
 * The /informationen/<slug> pages are the entries of the TYPO3 information
 * menu. A TYPO3 outage only drops these few URLs (fetchTypo3Data returns
 * undefined) instead of failing the static shard.
 */
async function informationSlugRoutes(): Promise<StaticRoute[]> {
  const menu = findT3ContentElement(
    await fetchTypo3Data(endpoints.T3Api.information),
    "menu_subpages",
  );
  if (!menu) {
    log.warn("sitemap: information menu unavailable, omitting its subpages");
    return [];
  }
  return menu.content.menu
    .map(({ link }) => link)
    .filter((link) => link.startsWith("/informationen/"))
    .map((path) => ({ path, priority: 0.5, changeFrequency: "monthly" }));
}

async function staticShard(): Promise<MetadataRoute.Sitemap> {
  // No lastModified: the sitemap is revalidated daily, and a fresh timestamp
  // on every build would claim all pages changed each day. Omitting it is
  // better than lying; Google falls back to its own crawl signal.
  const routes = [...STATIC_ROUTES, ...(await informationSlugRoutes())];
  return routes.map((route) => ({
    url: `${BASE_URL}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}

function sliceEntries(
  names: string[],
  shardIndex: number,
  basePath: string,
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
  priority: number,
): MetadataRoute.Sitemap {
  const start = shardIndex * SHARD_SIZE;
  return names.slice(start, start + SHARD_SIZE).map((name) => ({
    url: `${BASE_URL}${basePath}/${encodeURIComponent(name)}`,
    changeFrequency,
    priority,
  }));
}

export default async function sitemap({
  id,
}: {
  id: Promise<string>;
}): Promise<MetadataRoute.Sitemap> {
  // Next.js 16 breaking change: `id` is now a `Promise<string>` (previously
  // a plain number/string). The awaited value is the URL slug — for
  // `/sitemap/0.xml` that's the literal `"0.xml"`, extension included — so
  // parseInt strips the `.xml` and yields the numeric shard index.
  // See https://github.com/vercel/next.js/issues/85632
  const rawId = await id;
  const shardId = parseInt(rawId, 10);

  if (shardId === 0) {
    return staticShard();
  }

  const { datasetShards, showcaseShards } = await computeLayout();
  if (!(shardId > 0 && shardId <= datasetShards + showcaseShards)) {
    notFound();
  }
  const shardIndex = shardId - 1;

  if (shardIndex < datasetShards) {
    const datasets = await getCachedDatasetNames();
    return sliceEntries(datasets, shardIndex, "/suche/daten", "weekly", 0.6);
  }

  const showcases = await getCachedShowcaseNames();
  return sliceEntries(
    showcases,
    shardIndex - datasetShards,
    "/suche/anwendung",
    "monthly",
    0.5,
  );
}
