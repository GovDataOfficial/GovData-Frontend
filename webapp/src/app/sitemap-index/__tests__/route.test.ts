import { describe, expect, it, vi } from "vitest";

import { listShardIds } from "@/app/sitemap";

import { GET } from "../route";

vi.mock("@/app/sitemap", () => ({
  listShardIds: vi.fn(),
}));

describe("sitemap-index route", () => {
  it("lists every shard in a sitemap index", async () => {
    vi.mocked(listShardIds).mockResolvedValue([{ id: 0 }, { id: 1 }]);

    const response = await GET();
    const body = await response.text();

    expect(response.headers.get("Content-Type")).toBe(
      "application/xml; charset=utf-8",
    );
    expect(body).toContain("<sitemapindex");
    expect(body).toContain("<loc>https://www.govdata.de/sitemap/0.xml</loc>");
    expect(body).toContain("<loc>https://www.govdata.de/sitemap/1.xml</loc>");
    expect(body.match(/<sitemap>/g)).toHaveLength(2);
  });
});
