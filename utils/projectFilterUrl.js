// Shared URL query-string helpers so the homepage Mega Searchbox can hand off
// all active filters cleanly to /off-plan-project and /buy-project.

export function serializeProjectFilters({
  search = "",
  developer = "",
  locations = [],
  minPrice = null,
  maxPrice = null,
  unitTypes = [],
  bedrooms = [],
  handoverYears = [],
  tag = "",
  sort = "",
} = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (developer) params.set("developer", developer);
  if (locations.length) params.set("locations", locations.join(","));
  if (minPrice != null) params.set("minPrice", String(minPrice));
  if (maxPrice != null) params.set("maxPrice", String(maxPrice));
  if (unitTypes.length) params.set("unitTypes", unitTypes.join(","));
  if (bedrooms.length) params.set("bedrooms", bedrooms.join(","));
  if (handoverYears.length) params.set("handoverYears", handoverYears.join(","));
  if (tag) params.set("tag", tag);
  if (sort) params.set("sort", sort);
  return params.toString();
}

export function parseProjectFiltersFromSearch(searchStr) {
  if (!searchStr) return null;
  const params = new URLSearchParams(searchStr);
  const splitCsv = (key) => {
    const raw = params.get(key);
    return raw
      ? raw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
  };
  const parseNum = (key) => {
    const raw = params.get(key);
    if (raw == null || raw === "") return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  };

  const search = params.get("search") || "";
  const developer = params.get("developer") || "";
  const tag = params.get("tag") || "";
  const sort = params.get("sort") || "";
  const megaFilters = {
    locations: splitCsv("locations"),
    minPrice: parseNum("minPrice"),
    maxPrice: parseNum("maxPrice"),
    unitTypes: splitCsv("unitTypes"),
    bedrooms: splitCsv("bedrooms"),
    handoverYears: splitCsv("handoverYears"),
  };

  const hasAny =
    Boolean(search) ||
    Boolean(developer) ||
    Boolean(tag) ||
    Boolean(sort) ||
    megaFilters.locations.length > 0 ||
    megaFilters.minPrice != null ||
    megaFilters.maxPrice != null ||
    megaFilters.unitTypes.length > 0 ||
    megaFilters.bedrooms.length > 0 ||
    megaFilters.handoverYears.length > 0;

  if (!hasAny) return null;
  return { search, developer, tag, sort, megaFilters };
}
