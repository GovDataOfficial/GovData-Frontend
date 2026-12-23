import { CategoryImage } from "@/app/_components/Categories/CategoryImage";
import {
  FALLBACK_HVD_CATEGORY_MAP,
  findHvdCategory,
  labelForHvdUri,
} from "@/app/_lib/hvdCategories";
import { FILTERS } from "@/app/_lib/URLHelper";
import { SearchDetailsInfoboxFilterTagAnchor } from "@/app/suche/_components/SearchDetailsInfobox/SearchDetailsInfoboxFilterTagAnchor";
import { HvdCategoryMap } from "@/types/types";

type TermCategories = {
  isHVD?: boolean;
  categories?: string[];
  title: string;
  /**
   * Backend-provided HVD vocabulary. Required only when `isHVD` is true; used to resolve
   * URI values to display labels (falls back to the URI when unknown).
   */
  hvdMap?: HvdCategoryMap;
};

export function TermCategories({
  title,
  categories,
  isHVD = false,
  hvdMap = {},
}: TermCategories) {
  if (!categories?.length) {
    return null;
  }

  return (
    <>
      <dt>{title}</dt>
      {categories.map((category) =>
        isHVD ? (
          <HvdTerm key={category} uri={category} hvdMap={hvdMap} />
        ) : (
          <GroupTerm key={category} category={category} />
        ),
      )}
    </>
  );
}

function HvdTerm({ uri, hvdMap }: { uri: string; hvdMap: HvdCategoryMap }) {
  // The empty and the legacy fallback maps only carry labels, they cannot prove
  // a category is unknown - so don't use them to decide whether to link.
  const hasFullVocabulary =
    Object.keys(hvdMap).length > 0 && hvdMap !== FALLBACK_HVD_CATEGORY_MAP;
  const isCurrent = findHvdCategory(uri, hvdMap)?.deprecated === false;
  const isLinkable = hasFullVocabulary ? isCurrent : true;
  const content = labelForHvdUri(uri, hvdMap);

  return (
    <dd>
      {isLinkable ? (
        <SearchDetailsInfoboxFilterTagAnchor
          searchCriteria={FILTERS.HVD_CATEGORIES}
          searchCriteriaValue={uri}
        >
          {content}
        </SearchDetailsInfoboxFilterTagAnchor>
      ) : (
        <span className="filter-tag mb-0_5 me-0_5">{content}</span>
      )}
    </dd>
  );
}

function GroupTerm({ category }: { category: string }) {
  return (
    <dd>
      <SearchDetailsInfoboxFilterTagAnchor
        searchCriteria={FILTERS.GROUPS}
        searchCriteriaValue={category}
      >
        <CategoryImage type={category} />
      </SearchDetailsInfoboxFilterTagAnchor>
    </dd>
  );
}
