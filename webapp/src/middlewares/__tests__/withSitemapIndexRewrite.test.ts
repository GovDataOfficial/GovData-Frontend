import { describe, expect, test } from "vitest";
import { NextRequest, NextResponse } from "next/server";

import { withSitemapIndexRewrite } from "@/middlewares/withSitemapIndexRewrite";

async function callWith(url: string) {
  const request = new NextRequest(new URL(url));
  return await withSitemapIndexRewrite(request, new NextResponse());
}

describe("withSitemapIndexRewrite", () => {
  test("rewrites /sitemap.xml to /sitemap-index", async () => {
    const result = await callWith("https://test.de/sitemap.xml");

    expect(result).toBeInstanceOf(Function);
    const response = result!();
    expect(response.headers.get("x-middleware-rewrite")).toBe(
      "https://test.de/sitemap-index",
    );
  });

  test.each(["/sitemap/0.xml", "/suche", "/sitemap.xml/foo"])(
    "does not touch %s",
    async (path) => {
      expect(await callWith(`https://test.de${path}`)).toBeUndefined();
    },
  );
});
