import { describe, expect, it } from "vitest";
import { ReadonlyURLSearchParams } from "next/navigation";

import { createNoJsLink } from "@/app/suche/_components/ResourceTable/ResourcesTableRowTop";

const params = (query: string) => new ReadonlyURLSearchParams(query);

describe("createNoJsLink", () => {
  it("opens a closed resource", () => {
    expect(createNoJsLink(params(""), "a")).toBe("?ids=a");
  });

  it("closes the open resource", () => {
    expect(createNoJsLink(params("ids=a"), "a")).toBe("?");
  });

  it("replaces another open resource instead of adding to it", () => {
    expect(createNoJsLink(params("ids=a"), "b")).toBe("?ids=b");
  });

  it("creates at most one distinct link per resource", () => {
    const resources = Array.from({ length: 11 }, (_, i) => `r${i}`);
    const reachable = new Set<string>(["?"]);
    const queue = ["?"];

    while (queue.length) {
      const current = queue.pop() as string;
      for (const id of resources) {
        const link = createNoJsLink(params(current.slice(1)), id);
        if (!reachable.has(link)) {
          reachable.add(link);
          queue.push(link);
        }
      }
    }

    expect(reachable.size).toBe(resources.length + 1);
  });

  it("keeps unrelated parameters", () => {
    expect(createNoJsLink(params("foo=1&ids=a"), "b")).toBe("?foo=1&ids=b");
  });
});
