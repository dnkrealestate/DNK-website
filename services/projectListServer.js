import { unstable_cache } from "next/cache";
import { URL } from "@/url/axios";

// Server-only (uses next/cache) — don't import this from client components.
//
// task/get-task-public is slow (~20s) and its response is now over Next's 2MB
// data-cache limit, so a plain `fetch(..., { next: { revalidate } })` of it is
// never cached. Every statically generated page then re-downloaded the whole
// list and the build failed on the 60s-per-page limit. Here the list is
// trimmed below the limit *before* caching, so all pages share one copy.

// Long-form article text used only on the project detail page, which loads its
// own full record via getProjectById().
const DETAIL_ONLY_FIELD =
  /^(about\d*|location|projectdescription|nearby\d+|dec\d+|point\d+|pointhead|a\d+|q\d+|faqTitle)$/;

function trimProject(project) {
  return Object.fromEntries(
    Object.entries(project).filter(([key]) => !DETAIL_ONLY_FIELD.test(key))
  );
}

const isBuild = process.env.NEXT_PHASE === "phase-production-build";
let pending = null;

async function fetchTrimmedList() {
  const res = await fetch(`${URL}task/get-task-public`, { cache: "no-store" });
  if (!res.ok) throw new Error(`get-task-public responded ${res.status}`);
  const data = await res.json();
  if (!data.success) throw new Error("get-task-public returned success: false");
  return data.data.map(trimProject);
}

// Concurrent callers share one request. During a build the result is kept for
// the whole build; at runtime it is released once settled.
function loadOnce() {
  if (!pending) {
    const request = fetchTrimmedList();
    pending = request;
    const release = () => {
      if (pending === request) pending = null;
    };
    request.then(() => {
      if (!isBuild) release();
    }, release);
  }
  return pending;
}

// Throws on failure so ISR keeps serving the last good page instead of
// replacing it with an empty one.
export const getCachedProjectList = unstable_cache(
  loadOnce,
  ["project-list-trimmed-v1"],
  { revalidate: 60 }
);
