import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { FALLBACK_HVD_CATEGORY_MAP } from "@/app/_lib/hvdCategories";
import { FILTERS } from "@/app/_lib/URLHelper";
import { TermCategories } from "@/app/suche/_components/SearchDetailsInfobox/partials/TermCategories";
import { HvdCategoryMap } from "@/types/types";

const GEO_URI = "http://data.europa.eu/bna/c_ac64a52d";

const HVD_MAP: HvdCategoryMap = {
  [GEO_URI]: {
    uri: GEO_URI,
    labelDe: "Georaum",
    labelEn: "Geospatial",
    parentUri: null,
    deprecated: false,
  },
};

describe("TermCategories", () => {
  it("renders null when categories are not provided", () => {
    const { container } = render(<TermCategories title="Test Title" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders null when categories are an empty array", () => {
    const { container } = render(
      <TermCategories title="Test Title" categories={[]} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders the title and category correctly", () => {
    const categories = ["ener"];
    render(<TermCategories title="Test Title" categories={categories} />);

    screen.getByText("Test Title");
    screen.getByText(/Energie/i);

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute(
      "href",
      expect.stringContaining(FILTERS.GROUPS),
    );
    expect(link).toHaveAttribute(
      "href",
      expect.stringContaining(categories[0]),
    );
  });

  it("renders HVD category with backend label and URI-based filter link", () => {
    render(
      <TermCategories
        title="Test Title"
        categories={[GEO_URI]}
        isHVD={true}
        hvdMap={HVD_MAP}
      />,
    );
    screen.getByText("Georaum");
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute(
      "href",
      expect.stringContaining(FILTERS.HVD_CATEGORIES),
    );
    expect(link).toHaveAttribute(
      "href",
      expect.stringContaining(encodeURIComponent(GEO_URI)),
    );
  });

  it("shows unknown HVD categories as unlinked URI text", () => {
    const unknownUri = "http://data.europa.eu/bna/c_unknown-future";
    render(
      <TermCategories
        title="Test Title"
        categories={[unknownUri]}
        isHVD={true}
        hvdMap={HVD_MAP}
      />,
    );

    screen.getByText(unknownUri);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("shows deprecated HVD categories unlinked", () => {
    const deprecatedUri = "http://data.europa.eu/bna/c_deprecated";
    render(
      <TermCategories
        title="Test Title"
        categories={[deprecatedUri]}
        isHVD={true}
        hvdMap={{
          [deprecatedUri]: {
            uri: deprecatedUri,
            labelDe: "Veraltet",
            labelEn: "Deprecated",
            parentUri: null,
            deprecated: true,
          },
        }}
      />,
    );

    screen.getByText("Veraltet");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("links valid and leaves deprecated categories unlinked in the same list", () => {
    const deprecatedUri = "http://data.europa.eu/bna/c_deprecated";
    render(
      <TermCategories
        title="Test Title"
        categories={[GEO_URI, deprecatedUri]}
        isHVD={true}
        hvdMap={{
          ...HVD_MAP,
          [deprecatedUri]: {
            uri: deprecatedUri,
            labelDe: "Veraltet",
            labelEn: "Deprecated",
            parentUri: null,
            deprecated: true,
          },
        }}
      />,
    );

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute(
      "href",
      expect.stringContaining(encodeURIComponent(GEO_URI)),
    );
    screen.getByText("Veraltet");
  });

  it("keeps HVD links when only the legacy fallback map is available", () => {
    const subCategoryUri = "http://data.europa.eu/bna/c_some-new-sub-category";
    render(
      <TermCategories
        title="Test Title"
        categories={[subCategoryUri]}
        isHVD={true}
        hvdMap={FALLBACK_HVD_CATEGORY_MAP}
      />,
    );

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute(
      "href",
      expect.stringContaining(encodeURIComponent(subCategoryUri)),
    );
    screen.getByText(subCategoryUri);
  });

  it("keeps HVD links when no vocabulary is provided", () => {
    const uri = "http://data.europa.eu/bna/c_no-vocabulary";
    render(
      <TermCategories
        title="Test Title"
        categories={[uri]}
        isHVD={true}
        hvdMap={{}}
      />,
    );

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute(
      "href",
      expect.stringContaining(encodeURIComponent(uri)),
    );
    screen.getByText(uri);
  });
});
