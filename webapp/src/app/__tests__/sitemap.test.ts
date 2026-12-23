// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fetchTypo3Data } from "@/app/_lib/getData";
import sitemap, { generateSitemaps, listShardIds } from "@/app/sitemap";

vi.mock("@/app/_lib/getData", () => ({
  authHeader: "Basic test",
  fetchTypo3Data: vi.fn(),
}));

vi.mock("next/cache", () => ({
  unstable_cache: <T extends (...args: unknown[]) => unknown>(fn: T) => fn,
}));

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("be_index_app2_url", "http://backend");
  vi.stubEnv("gd_public_base_url", "https://www.govdata.de");
  vi.stubEnv("BE_GD_AUTH_USER", "user");
  vi.stubEnv("BE_GD_AUTH_PASSWORD", "pw");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

function jsonResponse(body: unknown) {
  return {
    ok: true,
    status: 200,
    statusText: "OK",
    json: () => Promise.resolve(body),
  };
}

function noMoreHits() {
  return jsonResponse({ hits: [], scrollId: "", moreNextHitsAvailable: false });
}

/**
 * Convenience: mock the search backend so that `dataset` returns
 * `datasetNames` and `showcase` returns `showcaseNames`, with the full list
 * arriving in the initial (non-scroll) response.
 */
function mockBackend(datasetNames: string[], showcaseNames: string[]) {
  fetchMock.mockImplementation((url: string) => {
    if (url.includes("/search/search") && url.includes("type=dataset")) {
      return Promise.resolve(
        jsonResponse({
          hits: datasetNames.map((name) => ({ name })),
          scrollId: "",
          moreNextHitsAvailable: false,
        }),
      );
    }
    if (url.includes("/search/search") && url.includes("type=showcase")) {
      return Promise.resolve(
        jsonResponse({
          hits: showcaseNames.map((name) => ({ name })),
          scrollId: "",
          moreNextHitsAvailable: false,
        }),
      );
    }
    return Promise.resolve(noMoreHits());
  });
}

// Next.js 16 passes `id` as a `Promise<string>` containing the URL slug
// (e.g. "0.xml", "1.xml") — see the note in sitemap.ts.
function shardId(id: string) {
  return { id: Promise.resolve(id) };
}

describe("sitemap", () => {
  describe("shard 0 (static routes)", () => {
    it("should include the static routes with the configured base url", async () => {
      mockBackend([], []);

      const entries = await sitemap(shardId("0.xml"));
      const urls = entries.map((e) => e.url);

      expect(urls).toContain("https://www.govdata.de/");
      expect(urls).toContain("https://www.govdata.de/suche");
      expect(urls).toContain("https://www.govdata.de/informationen");
      expect(urls).toContain("https://www.govdata.de/impressum");
    });

    it("should not need the search backend for shard 0", async () => {
      mockBackend([], []);

      await sitemap(shardId("0.xml"));

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("should strip the .xml suffix from the URL slug id", async () => {
      // Regression: Next 16 hands the sitemap function `id` as
      // `Promise<"0.xml">` — parseInt must strip the extension, otherwise
      // shard 0 falls through to the showcase branch and comes back empty.
      mockBackend([], []);

      const entries = await sitemap(shardId("0.xml"));

      expect(entries.length).toBeGreaterThan(0);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe("information subpages", () => {
    const menu = (links: string[]) => ({
      content: {
        colPos0: [
          {
            type: "menu_subpages",
            content: { menu: links.map((link) => ({ title: link, link })) },
          },
        ],
      },
    });

    it("should list the TYPO3 information menu entries in shard 0", async () => {
      vi.mocked(fetchTypo3Data).mockResolvedValue(
        menu(["/informationen/ueber-uns", "https://extern.example/x"]) as never,
      );

      const urls = (await sitemap(shardId("0.xml"))).map((e) => e.url);

      expect(urls).toContain("https://www.govdata.de/informationen/ueber-uns");
      expect(urls).not.toContain("https://extern.example/x");
    });

    it("should still serve the static routes when TYPO3 is unavailable", async () => {
      vi.mocked(fetchTypo3Data).mockResolvedValue(undefined);

      const urls = (await sitemap(shardId("0.xml"))).map((e) => e.url);

      expect(urls).toContain("https://www.govdata.de/informationen");
    });
  });

  describe("dataset shards", () => {
    it("should emit one entry per dataset returned by the search index", async () => {
      mockBackend(["dataset-a", "dataset-b"], []);

      const urls = (await sitemap(shardId("1.xml"))).map((e) => e.url);

      expect(urls).toEqual([
        "https://www.govdata.de/suche/daten/dataset-a",
        "https://www.govdata.de/suche/daten/dataset-b",
      ]);
    });

    it("should url-encode dataset names that contain reserved characters", async () => {
      mockBackend(["name with spaces & symbols"], []);

      const urls = (await sitemap(shardId("1.xml"))).map((e) => e.url);

      expect(urls).toEqual([
        "https://www.govdata.de/suche/daten/name%20with%20spaces%20%26%20symbols",
      ]);
    });

    it("should follow the scroll cursor until the index signals it is exhausted", async () => {
      fetchMock.mockImplementation((url: string) => {
        if (url.includes("/search/search") && url.includes("type=dataset")) {
          return Promise.resolve(
            jsonResponse({
              hits: [{ name: "first" }],
              scrollId: "cursor-1",
              moreNextHitsAvailable: true,
            }),
          );
        }
        if (url.endsWith("/search/scroll/cursor-1")) {
          return Promise.resolve(
            jsonResponse({
              hits: [{ name: "second" }],
              scrollId: "cursor-2",
              moreNextHitsAvailable: false,
            }),
          );
        }
        return Promise.resolve(noMoreHits());
      });

      const urls = (await sitemap(shardId("1.xml"))).map((e) => e.url);

      expect(urls).toContain("https://www.govdata.de/suche/daten/first");
      expect(urls).toContain("https://www.govdata.de/suche/daten/second");
    });
  });

  describe("showcase shards", () => {
    it("should emit showcase entries after the dataset shards", async () => {
      mockBackend(["ds-1"], ["sc-1", "sc-2"]);

      // dataset fits in one shard → showcases are shard 2
      const urls = (await sitemap(shardId("2.xml"))).map((e) => e.url);

      expect(urls).toEqual([
        "https://www.govdata.de/suche/anwendung/sc-1",
        "https://www.govdata.de/suche/anwendung/sc-2",
      ]);
    });
  });

  describe("invalid shard ids", () => {
    it.each(["abc.xml", "-1.xml", "3.xml"])("should 404 for %s", async (id) => {
      mockBackend(["ds-1"], ["sc-1"]);

      await expect(sitemap(shardId(id))).rejects.toThrow(
        /NEXT_HTTP_ERROR_FALLBACK;404|NEXT_NOT_FOUND/,
      );
    });
  });

  describe("generateSitemaps", () => {
    it("should return one shard when both indexes are empty", async () => {
      mockBackend([], []);

      // Empty indexes still produce one dataset + one showcase shard
      // (Math.max(1, …)) so the sitemap index is stable and Google-crawlable.
      expect(await generateSitemaps()).toEqual([
        { id: 0 },
        { id: 1 },
        { id: 2 },
      ]);
    });

    it("should split large dataset lists across multiple shards", async () => {
      // 90_001 dataset names → 3 dataset shards (45k + 45k + 1)
      const many = Array.from({ length: 90_001 }, (_, i) => `d-${i}`);
      mockBackend(many, ["sc"]);

      const shards = await generateSitemaps();

      // static + 3 dataset shards + 1 showcase shard = 5
      expect(shards).toHaveLength(5);
    });
  });

  describe("backend outage", () => {
    it("should reject the dataset shard instead of serving an empty sitemap", async () => {
      fetchMock.mockRejectedValue(new Error("backend down"));

      // An empty list would be cached for 24h and replace the deployed sitemap.
      await expect(sitemap(shardId("1.xml"))).rejects.toThrow(
        /search fetch threw/,
      );
    });

    it("should reject on a non-ok backend response", async () => {
      fetchMock.mockResolvedValue({
        ok: false,
        status: 503,
        statusText: "Service Unavailable",
        json: () => Promise.resolve({}),
      });

      await expect(sitemap(shardId("1.xml"))).rejects.toThrow(
        /search fetch failed: 503/,
      );
    });

    it("should reject listShardIds so the index does not advertise shards without data", async () => {
      fetchMock.mockRejectedValue(new Error("backend down"));

      await expect(listShardIds()).rejects.toThrow(/search fetch threw/);
    });

    it("should let the build pass with only the static shard when the backend is down", async () => {
      fetchMock.mockRejectedValue(new Error("backend down"));

      expect(await generateSitemaps()).toEqual([{ id: 0 }]);
    });

    it("should reject when the backend reports more hits but no scroll cursor", async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({
          hits: [{ name: "only-one" }],
          scrollId: "",
          moreNextHitsAvailable: true,
        }),
      );

      await expect(sitemap(shardId("1.xml"))).rejects.toThrow(
        /sent no scroll cursor/,
      );
    });
  });

  it("should not stamp lastModified on the static routes", async () => {
    mockBackend([], []);

    const entries = await sitemap(shardId("0.xml"));

    expect(entries.every((e) => e.lastModified === undefined)).toBe(true);
  });

  it("should still return static entries when the search backend is unreachable", async () => {
    fetchMock.mockRejectedValue(new Error("backend down"));

    const urls = (await sitemap(shardId("0.xml"))).map((e) => e.url);

    expect(urls).toContain("https://www.govdata.de/");
  });
});
