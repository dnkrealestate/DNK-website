"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { IoSearch, IoClose, IoOptionsOutline, IoChevronDown } from "react-icons/io5";
import {
  MdLocationPin,
  MdOutlineBed,
  MdOutlineApartment,
  MdOutlineCalendarToday,
  MdOutlineBusiness,
  MdOutlineArrowForward,
  MdRestartAlt,
  MdCheck,
  MdTrendingUp,
} from "react-icons/md";
import { WWURL } from "@/url/axios";
import DemoImage from "@/public/assets/icons/image_demo.webp";
import {
  buildLocationOptions,
  buildBedroomOptions,
  buildUnitTypeOptions,
  buildHandoverOptions,
  parsePrice,
  applyProjectFilters,
} from "@/utils/projectFilters";
import { getCreatedTime } from "@/utils/projectSort";
import { serializeProjectFilters, parseProjectFiltersFromSearch } from "@/utils/projectFilterUrl";
import { isActiveNewLaunch } from "@/utils/projectStatus";

const PRICE_PRESETS = [
  { label: "Any Budget", min: null, max: null },
  { label: "Under 1M", min: null, max: 1_000_000 },
  { label: "1M – 2M", min: 1_000_000, max: 2_000_000 },
  { label: "2M – 5M", min: 2_000_000, max: 5_000_000 },
  { label: "5M – 10M", min: 5_000_000, max: 10_000_000 },
  { label: "10M+", min: 10_000_000, max: null },
];

const HOME_STATUS_TABS = [
  { id: "all", label: "All Properties" },
  { id: "off-plan", label: "Off-Plan" },
  { id: "buy", label: "Ready to Move" },
];

const LISTING_STATUS_TABS = [
  { id: "off-plan", label: "Off-Plan", href: "/off-plan-project" },
  { id: "buy", label: "Ready to Move", href: "/buy-project" },
];

const TAG_OPTIONS = [
  { id: "", label: "Any Status" },
  { id: "newlaunch", label: "New Launch" },
];

const SORT_OPTIONS = [
  { id: "newest", label: "Newest First" },
  { id: "price-asc", label: "Price: Low → High" },
  { id: "price-desc", label: "Price: High → Low" },
];

const generateSlug = (name) =>
  String(name || "")
    .trim()
    .replace(/\s+/g, "-")
    .toLowerCase();

function formatPriceShort(value) {
  if (value == null) return "";
  if (value >= 1_000_000) {
    const m = value / 1_000_000;
    return `${Number.isInteger(m) ? m : m.toFixed(1)}M`;
  }
  if (value >= 1_000) return `${Math.round(value / 1_000)}K`;
  return String(value);
}

function formatBudgetLabel(minPrice, maxPrice) {
  if (minPrice == null && maxPrice == null) return "Any Budget";
  if (minPrice == null && maxPrice != null) return `Up to ${formatPriceShort(maxPrice)}`;
  if (minPrice != null && maxPrice == null) return `From ${formatPriceShort(minPrice)}`;
  return `${formatPriceShort(minPrice)} – ${formatPriceShort(maxPrice)}`;
}

function toggleValue(list, value) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function formatDeveloperLabel(raw) {
  return String(raw || "")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function HomeMegaSearch({
  projects = [],
  partners = [],
  mode = "home",
  fixedStatus = null,
  onResultsChange = null,
  syncUrl = false,
  resultsContainerRef = null,
}) {
  const isListing = mode === "listing";
  const router = useRouter();
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const [hydrated, setHydrated] = useState(!isListing);

  // Core filter state
  const [status, setStatus] = useState(fixedStatus || "all");
  const [query, setQuery] = useState("");
  const [locations, setLocations] = useState([]);
  const [unitTypes, setUnitTypes] = useState([]);
  const [minPrice, setMinPrice] = useState(null);
  const [maxPrice, setMaxPrice] = useState(null);
  const [developer, setDeveloper] = useState("");
  const [bedrooms, setBedrooms] = useState([]);
  const [handoverYears, setHandoverYears] = useState([]);
  const [tag, setTag] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  // UI state
  const [openMenu, setOpenMenu] = useState(null); // "search" | "location" | "type" | "budget" | "developer" | null
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [locationFilter, setLocationFilter] = useState("");
  const [developerFilter, setDeveloperFilter] = useState("");

  // Close popovers on outside click / Escape
  useEffect(() => {
    if (!openMenu) return;
    const handleOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [openMenu]);

  // On listing pages, hydrate initial filter state from the URL query string once on mount.
  useEffect(() => {
    if (!isListing) return;
    const parsed =
      typeof window !== "undefined"
        ? parseProjectFiltersFromSearch(window.location.search)
        : null;
    if (parsed) {
      if (parsed.search) setQuery(parsed.search);
      if (parsed.developer) setDeveloper(parsed.developer);
      if (parsed.megaFilters?.locations?.length) setLocations(parsed.megaFilters.locations);
      if (parsed.megaFilters?.unitTypes?.length) setUnitTypes(parsed.megaFilters.unitTypes);
      if (parsed.megaFilters?.minPrice != null) setMinPrice(parsed.megaFilters.minPrice);
      if (parsed.megaFilters?.maxPrice != null) setMaxPrice(parsed.megaFilters.maxPrice);
      if (parsed.megaFilters?.bedrooms?.length) setBedrooms(parsed.megaFilters.bedrooms);
      if (parsed.megaFilters?.handoverYears?.length) setHandoverYears(parsed.megaFilters.handoverYears);
      if (parsed.tag) setTag(parsed.tag);
      if (parsed.sort) setSortBy(parsed.sort);
      // Automatically open advanced drawer if any advanced filter arrived from the URL
      if (
        parsed.developer ||
        parsed.megaFilters?.bedrooms?.length ||
        parsed.megaFilters?.handoverYears?.length ||
        parsed.tag ||
        (parsed.sort && parsed.sort !== "newest")
      ) {
        setShowAdvanced(true);
      }
    }
    setHydrated(true);
  }, [isListing]);

  // Projects scoped by the selected status tab (for accurate facet counts)
  const tabProjects = useMemo(() => {
    if (status === "all") return projects;
    return projects.filter((p) => p?.status === status);
  }, [projects, status]);

  // Precomputed facet options with live counts
  const locationOptions = useMemo(() => buildLocationOptions(tabProjects), [tabProjects]);
  const unitTypeOptions = useMemo(() => buildUnitTypeOptions(tabProjects), [tabProjects]);
  const bedroomOptions = useMemo(() => buildBedroomOptions(tabProjects), [tabProjects]);
  const handoverOptions = useMemo(() => buildHandoverOptions(tabProjects), [tabProjects]);

  const developerOptions = useMemo(() => {
    const counts = new Map();
    for (const p of tabProjects) {
      if (!p?.developer) continue;
      counts.set(p.developer, (counts.get(p.developer) || 0) + 1);
    }
    // Include partners that may have zero in current tab only when viewing All
    if (status === "all" && Array.isArray(partners)) {
      for (const partner of partners) {
        const key = partner?.partnername;
        if (key && !counts.has(key)) counts.set(key, 0);
      }
    }
    return [...counts.entries()]
      .filter(([, count]) => count > 0 || status === "all")
      .map(([value, count]) => ({
        value,
        label: formatDeveloperLabel(value),
        count,
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [tabProjects, partners, status]);

  const filteredLocationOptions = useMemo(() => {
    const term = locationFilter.trim().toLowerCase();
    if (!term) return locationOptions;
    return locationOptions.filter((opt) => opt.label.toLowerCase().includes(term));
  }, [locationOptions, locationFilter]);

  const filteredDeveloperOptions = useMemo(() => {
    const term = developerFilter.trim().toLowerCase();
    if (!term) return developerOptions;
    return developerOptions.filter((opt) => opt.label.toLowerCase().includes(term));
  }, [developerOptions, developerFilter]);

  // Live filtered + sorted matching projects
  const matchedProjects = useMemo(() => {
    let list = tabProjects;

    if (developer) {
      list = list.filter((p) => p?.developer === developer);
    }
    if (tag) {
      list =
        tag === "newlaunch"
          ? list.filter((p) => isActiveNewLaunch(p))
          : list.filter((p) => p?.runingstatus === tag);
    }
    const term = query.trim().toLowerCase();
    if (term) {
      list = list.filter((p) => {
        const name = (p?.projectname || "").toLowerCase();
        const dev = formatDeveloperLabel(p?.developer).toLowerCase();
        const loc = (p?.locationname || "").toLowerCase();
        return name.includes(term) || dev.includes(term) || loc.includes(term);
      });
    }

    list = applyProjectFilters(list, {
      locations,
      minPrice,
      maxPrice,
      unitTypes,
      bedrooms,
      handoverYears,
    });

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => {
        const pa = parsePrice(a?.startingprice);
        const pb = parsePrice(b?.startingprice);
        if (pa == null && pb == null) return 0;
        if (pa == null) return 1;
        if (pb == null) return -1;
        return pa - pb;
      });
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => {
        const pa = parsePrice(a?.startingprice);
        const pb = parsePrice(b?.startingprice);
        if (pa == null && pb == null) return 0;
        if (pa == null) return 1;
        if (pb == null) return -1;
        return pb - pa;
      });
    } else {
      sorted.sort((a, b) => getCreatedTime(b) - getCreatedTime(a));
    }
    return sorted;
  }, [
    tabProjects,
    developer,
    tag,
    query,
    locations,
    minPrice,
    maxPrice,
    unitTypes,
    bedrooms,
    handoverYears,
    sortBy,
  ]);

  // Quick popular locations for one-click chips
  const quickLocations = useMemo(() => locationOptions.slice(0, 5), [locationOptions]);

  const activeAdvancedCount =
    (developer ? 1 : 0) +
    bedrooms.length +
    handoverYears.length +
    (tag ? 1 : 0) +
    (sortBy !== "newest" ? 1 : 0);

  const hasAnyFilter =
    Boolean(query.trim()) ||
    locations.length > 0 ||
    unitTypes.length > 0 ||
    minPrice != null ||
    maxPrice != null ||
    Boolean(developer) ||
    bedrooms.length > 0 ||
    handoverYears.length > 0 ||
    Boolean(tag);

  const clearAll = useCallback(() => {
    setQuery("");
    setLocations([]);
    setUnitTypes([]);
    setMinPrice(null);
    setMaxPrice(null);
    setDeveloper("");
    setBedrooms([]);
    setHandoverYears([]);
    setTag("");
    setSortBy("newest");
    setLocationFilter("");
    setDeveloperFilter("");
    setOpenMenu(null);
  }, []);

  // Build destination route (/off-plan-project or /buy-project) with full filter state
  const targetRoute = useMemo(() => {
    if (status === "buy") return "/buy-project";
    if (status === "off-plan") return "/off-plan-project";
    // For "all", pick the page that actually contains matching listings
    const offPlanMatches = matchedProjects.filter((p) => p?.status === "off-plan").length;
    const buyMatches = matchedProjects.filter((p) => p?.status === "buy").length;
    if (offPlanMatches === 0 && buyMatches > 0) return "/buy-project";
    return "/off-plan-project";
  }, [status, matchedProjects]);

  const destinationUrl = useMemo(() => {
    const qs = serializeProjectFilters({
      search: query,
      developer,
      locations,
      minPrice,
      maxPrice,
      unitTypes,
      bedrooms,
      handoverYears,
      tag,
      sort: sortBy !== "newest" ? sortBy : "",
    });
    return qs ? `${targetRoute}?${qs}` : targetRoute;
  }, [
    targetRoute,
    query,
    developer,
    locations,
    minPrice,
    maxPrice,
    unitTypes,
    bedrooms,
    handoverYears,
    tag,
    sortBy,
  ]);

  const pushSearchEvent = useCallback(
    (action, extra = {}) => {
      if (typeof window === "undefined") return;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: isListing ? "listing_mega_search" : "home_mega_search",
        action,
        status,
        query: query.trim(),
        result_count: matchedProjects.length,
        locations_count: locations.length,
        unit_types_count: unitTypes.length,
        bedrooms_count: bedrooms.length,
        developer: developer || "",
        ...extra,
      });
    },
    [isListing, status, query, matchedProjects.length, locations.length, unitTypes.length, bedrooms.length, developer]
  );

  // Sync filtered results back to parent listing grid & keep URL shareable on listing pages.
  useEffect(() => {
    if (!isListing || !hydrated) return;
    onResultsChange?.(matchedProjects, { hasAnyFilter, clearAll });
    if (syncUrl && typeof window !== "undefined") {
      const qs = serializeProjectFilters({
        search: query,
        developer,
        locations,
        minPrice,
        maxPrice,
        unitTypes,
        bedrooms,
        handoverYears,
        tag,
        sort: sortBy !== "newest" ? sortBy : "",
      });
      const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
      if (window.location.pathname + window.location.search !== nextUrl) {
        window.history.replaceState(null, "", nextUrl);
      }
    }
  }, [
    isListing,
    hydrated,
    syncUrl,
    onResultsChange,
    matchedProjects,
    hasAnyFilter,
    clearAll,
    query,
    developer,
    locations,
    minPrice,
    maxPrice,
    unitTypes,
    bedrooms,
    handoverYears,
    tag,
    sortBy,
  ]);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    setOpenMenu(null);
    pushSearchEvent("submit");
    if (isListing) {
      resultsContainerRef?.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    router.push(destinationUrl);
  };

  const handleTabClick = (tab) => {
    if (!isListing) {
      setStatus(tab.id);
      return;
    }
    if (tab.id === status) return;
    const qs = serializeProjectFilters({
      search: query,
      developer,
      locations,
      minPrice,
      maxPrice,
      unitTypes,
      bedrooms,
      handoverYears,
      tag,
      sort: sortBy !== "newest" ? sortBy : "",
    });
    router.push(qs ? `${tab.href}?${qs}` : tab.href);
  };

  const statusTabs = isListing ? LISTING_STATUS_TABS : HOME_STATUS_TABS;

  // Build removable active filter chips
  const activeChips = useMemo(() => {
    const chips = [];
    if (query.trim()) {
      chips.push({
        id: "q",
        label: `“${query.trim()}”`,
        onRemove: () => setQuery(""),
      });
    }
    for (const locKey of locations) {
      const opt = locationOptions.find((o) => o.key === locKey);
      chips.push({
        id: `loc-${locKey}`,
        label: opt?.label || locKey,
        onRemove: () => setLocations((prev) => prev.filter((v) => v !== locKey)),
      });
    }
    for (const typeKey of unitTypes) {
      const opt = unitTypeOptions.find((o) => o.key === typeKey);
      chips.push({
        id: `type-${typeKey}`,
        label: opt?.label || typeKey,
        onRemove: () => setUnitTypes((prev) => prev.filter((v) => v !== typeKey)),
      });
    }
    if (minPrice != null || maxPrice != null) {
      chips.push({
        id: "budget",
        label: `AED ${formatBudgetLabel(minPrice, maxPrice)}`,
        onRemove: () => {
          setMinPrice(null);
          setMaxPrice(null);
        },
      });
    }
    if (developer) {
      chips.push({
        id: "dev",
        label: formatDeveloperLabel(developer),
        onRemove: () => setDeveloper(""),
      });
    }
    for (const br of bedrooms) {
      chips.push({
        id: `br-${br}`,
        label: br === "Studio" ? "Studio" : `${br} BR`,
        onRemove: () => setBedrooms((prev) => prev.filter((v) => v !== br)),
      });
    }
    for (const yr of handoverYears) {
      chips.push({
        id: `yr-${yr}`,
        label: yr,
        onRemove: () => setHandoverYears((prev) => prev.filter((v) => v !== yr)),
      });
    }
    if (tag === "newlaunch") {
      chips.push({
        id: "tag",
        label: "New Launch",
        onRemove: () => setTag(""),
      });
    }
    return chips;
  }, [
    query,
    locations,
    locationOptions,
    unitTypes,
    unitTypeOptions,
    minPrice,
    maxPrice,
    developer,
    bedrooms,
    handoverYears,
    tag,
  ]);

  const locationSummary =
    locations.length === 0
      ? "All Locations"
      : locations.length === 1
      ? locationOptions.find((o) => o.key === locations[0])?.label || locations[0]
      : `${locations.length} Locations`;

  const typeSummary =
    unitTypes.length === 0
      ? "All Types"
      : unitTypes.length === 1
      ? unitTypeOptions.find((o) => o.key === unitTypes[0])?.label || unitTypes[0]
      : `${unitTypes.length} Types`;

  const budgetSummary = formatBudgetLabel(minPrice, maxPrice);

  const autocompleteMatches = useMemo(() => matchedProjects.slice(0, 6), [matchedProjects]);
  const previewMatches = useMemo(() => matchedProjects.slice(0, 6), [matchedProjects]);
  const showAutocomplete = openMenu === "search" && query.trim().length > 0;
  const showLivePreview = !isListing && hasAnyFilter && showPreview && !showAutocomplete;

  const toggleMenu = (name) => {
    setOpenMenu((prev) => (prev === name ? null : name));
  };

  return (
    <section
      aria-label="Search Dubai properties"
      className="relative z-[35] w-full bg-[#040406] px-3 sm:px-4 pt-px pb-4 md:pb-6"
    >
      <div
        ref={rootRef}
        className="relative mx-auto max-w-[1240px] -mt-5 sm:-mt-10 md:-mt-14 rounded-2xl border border-[#FAC25A]/30 bg-[#0d0e13]/95 sm:backdrop-blur-md shadow-[0_24px_60px_-16px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.03)]"
      >
        {/* Top Row: Category Tabs + Live Count */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 pt-3 sm:pt-4 pb-3 border-b border-white/[0.08]">
          <div
            role="tablist"
            aria-label="Property status"
            className="inline-flex items-center rounded-xl bg-black/50 p-1 border border-white/[0.08]"
          >
            {statusTabs.map((tab) => {
              const active = status === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleTabClick(tab)}
                  className={`px-3 sm:px-4 py-1.5 rounded-lg text-[11.5px] sm:text-xs font-semibold tracking-wide transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-gradient-to-r from-[#FFC700] to-[#CE8745] text-black shadow-[0_4px_14px_rgba(250,194,90,0.28)]"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAC25A]/10 border border-[#FAC25A]/25 px-3 py-1 text-[11px] font-medium text-[#ffe5a0] tabular-nums">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FFC700]" aria-hidden="true" />
              <span>
                {matchedProjects.length}{" "}
                {matchedProjects.length === 1 ? "Property" : "Properties"}
              </span>
            </span>

            {hasAnyFilter && (
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-white/60 hover:text-[#FFC700] transition-colors cursor-pointer"
              >
                <MdRestartAlt className="text-sm" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Main Search Form Row */}
        <form onSubmit={handleSubmit} className="p-3 sm:p-4 md:p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-3 items-stretch">
            {/* 1. Keyword Search with Instant Autocomplete */}
            <div className="relative lg:col-span-4">
              <label htmlFor="home-mega-search-input" className="sr-only">
                Search by project name, developer, or location
              </label>
              <div
                className={`flex h-full min-h-[54px] items-center gap-2.5 rounded-xl border px-3.5 transition-colors bg-black/55 ${
                  openMenu === "search"
                    ? "border-[#FFC700] ring-1 ring-[#FFC700]/30"
                    : "border-white/15 hover:border-white/30"
                }`}
              >
                <IoSearch className="text-[#FFC700] text-lg shrink-0" aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <span className="block text-[10px] uppercase tracking-[0.12em] text-white/45 font-medium leading-none mb-1">
                    Search
                  </span>
                  <input
                    ref={inputRef}
                    id="home-mega-search-input"
                    type="text"
                    value={query}
                    onFocus={() => setOpenMenu("search")}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setOpenMenu("search");
                      setShowPreview(true);
                    }}
                    placeholder="Project, community, or developer..."
                    autoComplete="off"
                    className="w-full bg-transparent text-[13px] sm:text-sm text-white placeholder:text-white/40 outline-none leading-tight"
                  />
                </div>
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search text"
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                    className="text-white/50 hover:text-white p-1 rounded-full cursor-pointer"
                  >
                    <IoClose className="text-base" />
                  </button>
                )}
              </div>

              {/* Instant Autocomplete Dropdown */}
              {showAutocomplete && (
                <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 rounded-xl border border-[#FAC25A]/25 bg-[#101116] shadow-2xl overflow-hidden">
                  <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/[0.08] text-[11px] text-white/50">
                    <span>Instant Matches</span>
                    <span className="tabular-nums text-[#ffe5a0]">{matchedProjects.length} found</span>
                  </div>
                  {autocompleteMatches.length > 0 ? (
                    <ul className="max-h-[300px] overflow-y-auto divide-y divide-white/[0.06]">
                      {autocompleteMatches.map((item) => {
                        const slug = generateSlug(item.projectname);
                        return (
                          <li key={item._id || slug}>
                            <Link
                              href={`/projects/${slug}`}
                              onClick={() => {
                                setOpenMenu(null);
                                pushSearchEvent("autocomplete_click", {
                                  project_name: item.projectname,
                                });
                              }}
                              className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-white/[0.06] transition-colors"
                            >
                              <div className="relative w-12 h-10 rounded-lg overflow-hidden shrink-0 bg-white/5">
                                <Image
                                  src={item.thumbnail ? WWURL + item.thumbnail : DemoImage}
                                  alt={item.projectname || "Project"}
                                  fill
                                  sizes="48px"
                                  className="object-cover"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="m-0 text-xs font-semibold text-white truncate">
                                  {item.projectname}
                                </p>
                                <p className="m-0 text-[11px] text-white/55 truncate">
                                  {formatDeveloperLabel(item.developer)}
                                  {item.locationname ? ` · ${item.locationname}` : ""}
                                </p>
                              </div>
                              {item.startingprice && (
                                <span className="text-[10.5px] font-semibold text-[#FFC700] whitespace-nowrap shrink-0">
                                  {item.startingprice}
                                </span>
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="px-3.5 py-4 text-xs text-white/50 m-0">
                      No properties match “{query.trim()}”. Try clearing a filter.
                    </p>
                  )}
                  {matchedProjects.length > 0 && (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="flex w-full items-center justify-center gap-1.5 border-t border-white/[0.08] bg-[#FAC25A]/[0.08] py-2.5 text-xs font-semibold text-[#FFC700] hover:bg-[#FAC25A]/[0.16] transition-colors cursor-pointer"
                    >
                      View all {matchedProjects.length} matching projects
                      <MdOutlineArrowForward className="text-sm" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* 2. Location Multi-Select Popover */}
            <div className="relative lg:col-span-2">
              <button
                type="button"
                aria-expanded={openMenu === "location"}
                onClick={() => toggleMenu("location")}
                className={`flex h-full min-h-[54px] w-full items-center justify-between gap-2 rounded-xl border px-3 text-left transition-colors bg-black/55 cursor-pointer ${
                  openMenu === "location" || locations.length > 0
                    ? "border-[#FAC25A]/70"
                    : "border-white/15 hover:border-white/30"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MdLocationPin className="text-[#FFC700] text-lg shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="block text-[10px] uppercase tracking-[0.12em] text-white/45 font-medium leading-none mb-1">
                      Location
                    </span>
                    <span className="block text-[12.5px] font-medium text-white truncate">
                      {locationSummary}
                    </span>
                  </div>
                </div>
                <IoChevronDown
                  className={`text-white/50 text-sm shrink-0 transition-transform ${
                    openMenu === "location" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openMenu === "location" && (
                <div className="absolute left-0 right-0 md:right-auto md:w-[300px] top-[calc(100%+8px)] z-50 rounded-xl border border-[#FAC25A]/25 bg-[#101116] p-3 shadow-2xl">
                  <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 mb-2.5">
                    <IoSearch className="text-white/45 text-sm shrink-0" />
                    <input
                      type="text"
                      value={locationFilter}
                      onChange={(e) => setLocationFilter(e.target.value)}
                      placeholder="Filter community..."
                      className="w-full bg-transparent text-xs text-white placeholder:text-white/40 outline-none"
                    />
                  </div>
                  <div className="max-h-56 overflow-y-auto space-y-0.5 pr-1">
                    {filteredLocationOptions.length === 0 ? (
                      <p className="text-xs text-white/45 py-2 text-center m-0">No matching areas</p>
                    ) : (
                      filteredLocationOptions.map((opt) => {
                        const checked = locations.includes(opt.key);
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => setLocations((prev) => toggleValue(prev, opt.key))}
                            className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-xs transition-colors cursor-pointer ${
                              checked
                                ? "bg-[#FFC700]/15 text-[#ffe5a0]"
                                : "text-white/80 hover:bg-white/[0.06]"
                            }`}
                          >
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                checked
                                  ? "border-[#FFC700] bg-[#FFC700] text-black"
                                  : "border-white/30"
                              }`}
                            >
                              {checked && <MdCheck className="text-xs" />}
                            </span>
                            <span className="flex-1 truncate">{opt.label}</span>
                            <span className="text-[10.5px] text-white/40 tabular-nums">
                              {opt.count}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setLocations([])}
                      disabled={locations.length === 0}
                      className="text-[11px] text-white/55 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenMenu(null)}
                      className="rounded-lg bg-[#FFC700] px-3 py-1 text-[11px] font-semibold text-black cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Unit / Property Type Popover */}
            <div className="relative lg:col-span-2">
              <button
                type="button"
                aria-expanded={openMenu === "type"}
                onClick={() => toggleMenu("type")}
                className={`flex h-full min-h-[54px] w-full items-center justify-between gap-2 rounded-xl border px-3 text-left transition-colors bg-black/55 cursor-pointer ${
                  openMenu === "type" || unitTypes.length > 0
                    ? "border-[#FAC25A]/70"
                    : "border-white/15 hover:border-white/30"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MdOutlineApartment className="text-[#FFC700] text-lg shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="block text-[10px] uppercase tracking-[0.12em] text-white/45 font-medium leading-none mb-1">
                      Property Type
                    </span>
                    <span className="block text-[12.5px] font-medium text-white truncate">
                      {typeSummary}
                    </span>
                  </div>
                </div>
                <IoChevronDown
                  className={`text-white/50 text-sm shrink-0 transition-transform ${
                    openMenu === "type" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openMenu === "type" && (
                <div className="absolute left-0 right-0 md:right-auto md:w-[290px] top-[calc(100%+8px)] z-50 rounded-xl border border-[#FAC25A]/25 bg-[#101116] p-3 shadow-2xl">
                  <div className="flex flex-wrap gap-1.5 max-h-56 overflow-y-auto">
                    {unitTypeOptions.length === 0 ? (
                      <p className="text-xs text-white/45 m-0 py-2">No property types listed</p>
                    ) : (
                      unitTypeOptions.map((opt) => {
                        const active = unitTypes.includes(opt.key);
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => setUnitTypes((prev) => toggleValue(prev, opt.key))}
                            className={`rounded-full border px-3 py-1.5 text-xs transition-colors cursor-pointer ${
                              active
                                ? "border-[#FFC700] bg-[#FFC700] text-black font-semibold"
                                : "border-white/20 text-white/80 hover:border-white/45"
                            }`}
                          >
                            {opt.label}{" "}
                            <span className={active ? "text-black/60" : "text-white/40"}>
                              ({opt.count})
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-2.5 mt-3 border-t border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setUnitTypes([])}
                      disabled={unitTypes.length === 0}
                      className="text-[11px] text-white/55 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenMenu(null)}
                      className="rounded-lg bg-[#FFC700] px-3 py-1 text-[11px] font-semibold text-black cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Budget / Price Popover */}
            <div className="relative lg:col-span-2">
              <button
                type="button"
                aria-expanded={openMenu === "budget"}
                onClick={() => toggleMenu("budget")}
                className={`flex h-full min-h-[54px] w-full items-center justify-between gap-2 rounded-xl border px-3 text-left transition-colors bg-black/55 cursor-pointer ${
                  openMenu === "budget" || minPrice != null || maxPrice != null
                    ? "border-[#FAC25A]/70"
                    : "border-white/15 hover:border-white/30"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MdTrendingUp className="text-[#FFC700] text-lg shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="block text-[10px] uppercase tracking-[0.12em] text-white/45 font-medium leading-none mb-1">
                      Budget (AED)
                    </span>
                    <span className="block text-[12.5px] font-medium text-white truncate">
                      {budgetSummary}
                    </span>
                  </div>
                </div>
                <IoChevronDown
                  className={`text-white/50 text-sm shrink-0 transition-transform ${
                    openMenu === "budget" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openMenu === "budget" && (
                <div className="absolute left-0 right-0 md:left-auto md:right-0 md:w-[300px] top-[calc(100%+8px)] z-50 rounded-xl border border-[#FAC25A]/25 bg-[#101116] p-3.5 shadow-2xl">
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-white/45 mb-1">
                        Min Price
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={100000}
                        placeholder="e.g. 1000000"
                        value={minPrice ?? ""}
                        onChange={(e) =>
                          setMinPrice(e.target.value === "" ? null : Math.max(0, Number(e.target.value)))
                        }
                        className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#FFC700]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-white/45 mb-1">
                        Max Price
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={100000}
                        placeholder="e.g. 5000000"
                        value={maxPrice ?? ""}
                        onChange={(e) =>
                          setMaxPrice(e.target.value === "" ? null : Math.max(0, Number(e.target.value)))
                        }
                        className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#FFC700]"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PRICE_PRESETS.map((preset) => {
                      const active = minPrice === preset.min && maxPrice === preset.max;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setMinPrice(preset.min);
                            setMaxPrice(preset.max);
                          }}
                          className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
                            active
                              ? "border-[#FFC700] bg-[#FFC700] text-black font-semibold"
                              : "border-white/20 text-white/80 hover:border-white/45"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex justify-end pt-2.5 mt-3 border-t border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setOpenMenu(null)}
                      className="rounded-lg bg-[#FFC700] px-3 py-1 text-[11px] font-semibold text-black cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 5. Actions: More Filters + Primary Search CTA */}
            <div className="flex gap-2 lg:col-span-2">
              <button
                type="button"
                aria-expanded={showAdvanced}
                onClick={() => setShowAdvanced((v) => !v)}
                title="More filters"
                className={`relative flex min-h-[54px] items-center justify-center rounded-xl border px-3 transition-colors cursor-pointer shrink-0 ${
                  showAdvanced || activeAdvancedCount > 0
                    ? "border-[#FFC700] bg-[#FFC700]/12 text-[#FFC700]"
                    : "border-white/15 bg-black/55 text-white/85 hover:border-white/35"
                }`}
              >
                <IoOptionsOutline className="text-xl" />
                {activeAdvancedCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FFC700] px-1 text-[10px] font-bold text-black">
                    {activeAdvancedCount}
                  </span>
                )}
              </button>

              <button
                type="submit"
                className="flex flex-1 min-h-[54px] items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FFC700] via-[#FAC25A] to-[#CE8745] px-4 text-xs sm:text-[13px] font-bold text-black shadow-[0_10px_24px_-6px_rgba(250,194,90,0.5)] hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
              >
                <IoSearch className="text-base shrink-0" />
                <span>Search</span>
              </button>
            </div>
          </div>

          {/* Expandable Advanced Filters Section */}
          {showAdvanced && (
            <div className="mt-3.5 pt-4 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Developer */}
              <div className="relative">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/60 mb-2">
                  <MdOutlineBusiness className="text-[#FFC700] text-sm" />
                  Developer
                </span>
                <button
                  type="button"
                  onClick={() => toggleMenu("developer")}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs text-left bg-black/50 transition-colors cursor-pointer ${
                    developer ? "border-[#FAC25A]/70 text-[#ffe5a0]" : "border-white/15 text-white/80 hover:border-white/30"
                  }`}
                >
                  <span className="truncate">
                    {developer ? formatDeveloperLabel(developer) : "All Developers"}
                  </span>
                  <IoChevronDown className="text-white/45 shrink-0" />
                </button>
                {openMenu === "developer" && (
                  <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-xl border border-[#FAC25A]/25 bg-[#101116] p-2.5 shadow-2xl">
                    <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-black/50 px-2 py-1 mb-2">
                      <IoSearch className="text-white/45 text-xs shrink-0" />
                      <input
                        type="text"
                        value={developerFilter}
                        onChange={(e) => setDeveloperFilter(e.target.value)}
                        placeholder="Search developer..."
                        className="w-full bg-transparent text-xs text-white placeholder:text-white/40 outline-none"
                      />
                    </div>
                    <div className="max-h-48 overflow-y-auto space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setDeveloper("");
                          setOpenMenu(null);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs cursor-pointer ${
                          !developer ? "bg-[#FFC700]/15 text-[#ffe5a0]" : "text-white/80 hover:bg-white/[0.06]"
                        }`}
                      >
                        <span>All Developers</span>
                      </button>
                      {filteredDeveloperOptions.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setDeveloper(opt.value);
                            setOpenMenu(null);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs cursor-pointer ${
                            developer === opt.value
                              ? "bg-[#FFC700]/15 text-[#ffe5a0]"
                              : "text-white/80 hover:bg-white/[0.06]"
                          }`}
                        >
                          <span className="truncate">{opt.label}</span>
                          <span className="text-[10.5px] text-white/40 tabular-nums shrink-0">
                            {opt.count}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Bedrooms */}
              <div>
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/60 mb-2">
                  <MdOutlineBed className="text-[#FFC700] text-sm" />
                  Bedrooms
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {bedroomOptions.slice(0, 8).map((opt) => {
                    const active = bedrooms.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setBedrooms((prev) => toggleValue(prev, opt.value))}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                          active
                            ? "border-[#FFC700] bg-[#FFC700] text-black"
                            : "border-white/15 text-white/75 hover:border-white/40"
                        }`}
                      >
                        {opt.value === "Studio" ? "Studio" : `${opt.value} BR`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Handover Year */}
              <div>
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/60 mb-2">
                  <MdOutlineCalendarToday className="text-[#FFC700] text-sm" />
                  Handover Year
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {handoverOptions.map((opt) => {
                    const active = handoverYears.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setHandoverYears((prev) => toggleValue(prev, opt.value))}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                          active
                            ? "border-[#FFC700] bg-[#FFC700] text-black"
                            : "border-white/15 text-white/75 hover:border-white/40"
                        }`}
                      >
                        {opt.value}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Highlight Tag & Sort */}
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-white/60 mb-2">
                  Tag &amp; Sort
                </span>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {TAG_OPTIONS.map((opt) => (
                    <button
                      key={opt.id || "any"}
                      type="button"
                      onClick={() => setTag(opt.id)}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        tag === opt.id
                          ? "border-[#FFC700] bg-[#FFC700]/15 text-[#FFC700]"
                          : "border-white/15 text-white/70 hover:border-white/40"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <select
                  aria-label="Sort matching properties"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-black/60 px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#FFC700]"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id} className="bg-[#101116]">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Quick Popular Communities (when no filters active) OR Active Removable Chips */}
          {activeChips.length > 0 ? (
            <div className="mt-3 pt-3 border-t border-white/[0.06] flex flex-wrap items-center gap-1.5">
              <span className="text-[10.5px] uppercase tracking-wider text-white/40 mr-1">
                Active:
              </span>
              {activeChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex items-center gap-1 rounded-full border border-[#FAC25A]/40 bg-[#FAC25A]/12 px-2.5 py-0.5 text-[11px] text-[#ffe5a0] hover:bg-[#FAC25A]/22 transition-colors cursor-pointer"
                >
                  <span className="max-w-[160px] truncate">{chip.label}</span>
                  <IoClose className="text-xs shrink-0" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAll}
                className="ml-1 text-[11px] font-medium text-white/50 hover:text-[#FFC700] underline underline-offset-2 cursor-pointer"
              >
                Clear all
              </button>
              {!isListing && !showPreview && (
                <button
                  type="button"
                  onClick={() => setShowPreview(true)}
                  className="ml-auto text-[11px] font-semibold text-[#FFC700] hover:underline cursor-pointer"
                >
                  Show {matchedProjects.length} preview{matchedProjects.length === 1 ? "" : "s"}
                </button>
              )}
            </div>
          ) : quickLocations.length > 0 ? (
            <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <span className="text-[10.5px] uppercase tracking-wider text-white/40 shrink-0 mr-1">
                Popular:
              </span>
              {quickLocations.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setLocations([opt.key]);
                    setShowPreview(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-white/75 hover:border-[#FAC25A]/50 hover:text-[#ffe5a0] transition-colors shrink-0 cursor-pointer"
                >
                  <span>{opt.label}</span>
                  <span className="text-white/35 text-[10px]">({opt.count})</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setTag("newlaunch");
                  setShowPreview(true);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[#FAC25A]/30 bg-[#FAC25A]/10 px-2.5 py-0.5 text-[11px] text-[#ffe5a0] hover:bg-[#FAC25A]/20 transition-colors shrink-0 cursor-pointer"
              >
                New Launches
              </button>
            </div>
          ) : null}
        </form>

        {/* Live Matching Results Preview Drawer (appears automatically when filters are active) */}
        {showLivePreview && (
          <div className="border-t border-white/[0.08] bg-black/35 px-3 sm:px-5 py-4 rounded-b-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <p className="m-0 text-xs font-medium text-white/80">
                Showing{" "}
                <span className="text-[#FFC700] font-semibold tabular-nums">
                  {previewMatches.length}
                </span>{" "}
                of{" "}
                <span className="text-white font-semibold tabular-nums">
                  {matchedProjects.length}
                </span>{" "}
                matching {matchedProjects.length === 1 ? "property" : "properties"}
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  className="text-[11px] text-white/45 hover:text-white cursor-pointer"
                >
                  Hide preview
                </button>
                {matchedProjects.length > 0 && (
                  <Link
                    href={destinationUrl}
                    onClick={() => pushSearchEvent("view_all_preview")}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFC700] hover:underline"
                  >
                    View all results
                    <MdOutlineArrowForward className="text-sm" />
                  </Link>
                )}
              </div>
            </div>

            {previewMatches.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {previewMatches.map((item) => {
                  const slug = generateSlug(item.projectname);
                  return (
                    <Link
                      key={item._id || slug}
                      href={`/projects/${slug}`}
                      onClick={() =>
                        pushSearchEvent("preview_card_click", {
                          project_name: item.projectname,
                        })
                      }
                      className="group flex items-center gap-3 rounded-xl border border-white/10 bg-[#0d0e13] p-2.5 hover:border-[#FAC25A]/55 transition-colors"
                    >
                      <div className="relative w-20 h-[72px] rounded-lg overflow-hidden shrink-0 bg-white/5">
                        <Image
                          src={item.thumbnail ? WWURL + item.thumbnail : DemoImage}
                          alt={item.projectname || "Dubai property"}
                          fill
                          sizes="80px"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {isActiveNewLaunch(item) && (
                          <span className="absolute top-1 left-1 rounded bg-[#B30000] px-1.5 py-0.5 text-[9px] font-semibold text-white uppercase">
                            New
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="m-0 text-[13px] font-semibold text-white truncate group-hover:text-[#FFC700] transition-colors">
                          {item.projectname}
                        </h3>
                        <p className="m-0 mt-0.5 text-[11px] text-white/55 truncate">
                          {formatDeveloperLabel(item.developer)}
                        </p>
                        {item.locationname && (
                          <p className="m-0 mt-0.5 flex items-center gap-0.5 text-[11px] text-white/45 truncate">
                            <MdLocationPin className="text-[#FAC25A] text-xs shrink-0" />
                            <span className="truncate">{item.locationname}</span>
                          </p>
                        )}
                        <div className="mt-1 flex items-center justify-between gap-2">
                          {item.startingprice ? (
                            <span className="text-[11px] font-bold text-[#FFC700] truncate">
                              {item.startingprice}
                            </span>
                          ) : (
                            <span className="text-[10.5px] text-white/40">Price on request</span>
                          )}
                          {item.handover && (
                            <span className="text-[10px] text-white/45 shrink-0">
                              {item.handover}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-white/10 bg-black/40 py-6 px-4 text-center">
                <p className="m-0 text-xs text-white/60">
                  No properties match all selected filters.
                </p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-[#FFC700] px-4 py-1.5 text-xs font-semibold text-black cursor-pointer"
                >
                  <MdRestartAlt className="text-sm" />
                  Reset filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
