import { parseHandoverYear } from "./projectFilters.js";

export const RUNING_STATUS_OPTIONS = [
  { value: "", label: "None" },
  { value: "newlaunch", label: "New Launch" },
  { value: "soldout", label: "Sold Out" },
];

export const CONSTRUCTION_STATUS_OPTIONS = [
  { value: "", label: "Auto (by handover date)" },
  { value: "under-construction", label: "Under Construction" },
  { value: "ready-to-move", label: "Ready to Move" },
  { value: "handed-over", label: "Handed Over" },
  { value: "completed", label: "Completed" },
  { value: "upcoming", label: "Upcoming" },
  { value: "on-hold", label: "On Hold" },
];

const CONSTRUCTION_BADGE_MAP = {
  "under-construction": { label: "Under Construction", tone: "dark" },
  "ready-to-move": { label: "Ready to Move", tone: "emerald" },
  "handed-over": { label: "Handed Over", tone: "emerald" },
  completed: { label: "Completed", tone: "emerald" },
  upcoming: { label: "Upcoming", tone: "gold" },
  "on-hold": { label: "On Hold", tone: "amber" },
};

const MONTH_INDEX = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

/**
 * Returns true when a project's handover date has passed:
 * - Year-only ("2025"): passed when year < current year.
 * - Quarter ("Q3 - 2026"): passed once that quarter's end month is before the current month.
 * - Month ("Jun - 2026", "Dec 2026"): passed once that month is before the current month.
 * - "TBA" / "Announcing Soon" / empty: returns false.
 */
export function isHandoverPassed(handover, now = new Date()) {
  const year = parseHandoverYear(handover);
  if (year == null) return false;

  const curYear = now.getFullYear();
  if (year < curYear) return true;
  if (year > curYear) return false;

  // Same calendar year — check quarter or month if provided
  const raw = String(handover || "").toLowerCase();
  const curMonth = now.getMonth(); // 0..11

  const quarterMatch = raw.match(/\bq\s*([1-4])\b/);
  if (quarterMatch) {
    const endMonth = Number(quarterMatch[1]) * 3 - 1; // Q1->2, Q2->5, Q3->8, Q4->11
    return endMonth < curMonth;
  }

  const monthMatch = raw.match(
    /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/
  );
  if (monthMatch && MONTH_INDEX[monthMatch[1]] !== undefined) {
    return MONTH_INDEX[monthMatch[1]] < curMonth;
  }

  return false;
}

export function normalizeRuningStatus(raw) {
  return String(raw || "").trim().toLowerCase();
}

export function normalizeConstructionStatus(raw) {
  return String(raw || "").trim().toLowerCase();
}

/**
 * Returns true only when a project should actively be treated/filtered as a
 * New Launch (not crossed its handover year and not marked handed over/ready/completed).
 */
export function isActiveNewLaunch(project, now = new Date()) {
  if (!project) return false;
  const runing = normalizeRuningStatus(project.runingstatus);
  if (runing !== "newlaunch") return false;
  if (isHandoverPassed(project.handover, now)) return false;
  const cs = normalizeConstructionStatus(project.constructionStatus);
  if (cs === "handed-over" || cs === "completed" || cs === "ready-to-move") {
    return false;
  }
  return true;
}

/**
 * Computes consistent badge visibility for project cards & detail pages.
 * - If handover year has passed (and no explicit constructionStatus override is set):
 *   hides both "New Launch" and "Under Construction" badges.
 * - "Sold Out" always remains visible.
 * - Explicit constructionStatus set in the dashboard always takes precedence.
 */
export function getProjectBadgeState(project, statusLabelFallback = null, now = new Date()) {
  const handoverPassed = isHandoverPassed(project?.handover, now);
  const runing = normalizeRuningStatus(project?.runingstatus);
  const cs = normalizeConstructionStatus(project?.constructionStatus);
  const isReadyCategory = project?.status === "buy";

  const showSoldOut = runing === "soldout";
  const showNewLaunch =
    runing === "newlaunch" &&
    !handoverPassed &&
    cs !== "handed-over" &&
    cs !== "completed" &&
    cs !== "ready-to-move";

  let constructionBadge = null;
  if (cs && CONSTRUCTION_BADGE_MAP[cs]) {
    constructionBadge = CONSTRUCTION_BADGE_MAP[cs];
  } else if (isReadyCategory) {
    constructionBadge = { label: statusLabelFallback || "Ready to Move", tone: "emerald" };
  } else if (!handoverPassed) {
    constructionBadge = { label: statusLabelFallback || "Under Construction", tone: "dark" };
  }

  return {
    handoverPassed,
    showNewLaunch,
    showSoldOut,
    constructionBadge,
    runingStatus: runing,
    constructionStatus: cs,
  };
}
