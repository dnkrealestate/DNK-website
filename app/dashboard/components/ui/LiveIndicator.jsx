"use client";

import { useEffect, useState } from "react";
import { MdRefresh } from "react-icons/md";
import { formatSecondsAgo } from "../../hooks/usePolling";

export default function LiveIndicator({ lastUpdated, refreshing, onRefresh }) {
  const [, forceTick] = useState(0);

  // Re-render every few seconds so the "Xs ago" text stays current.
  useEffect(() => {
    const id = setInterval(() => forceTick((n) => n + 1), 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs text-slate-500 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
      <span className="flex items-center gap-1.5 font-medium text-emerald-700">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        Live
      </span>
      {lastUpdated && (
        <>
          <span className="h-3 w-px bg-slate-200" aria-hidden="true" />
          <span className="tabular-nums text-slate-500">
            {formatSecondsAgo(lastUpdated)}
          </span>
        </>
      )}
      <button
        type="button"
        onClick={onRefresh}
        disabled={refreshing}
        title="Refresh now"
        aria-label="Refresh now"
        className="ml-0.5 flex h-6 w-6 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
      >
        <MdRefresh className={`text-sm ${refreshing ? "animate-spin" : ""}`} />
      </button>
    </div>
  );
}
