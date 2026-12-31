"use client";
import { MdTrendingUp, MdTrendingDown, MdRemove } from "react-icons/md";

export default function DeltaBadge({ current, previous }) {
  if (!previous) {
    if (!current) return null;
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700 ring-1 ring-inset ring-teal-600/15">
        New
      </span>
    );
  }

  const pct = ((current - previous) / previous) * 100;
  const rounded = Math.round(Math.abs(pct));

  if (rounded === 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
        <MdRemove className="text-xs" /> 0%
      </span>
    );
  }

  const isUp = pct > 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
        isUp
          ? "bg-emerald-50 text-emerald-700 ring-emerald-600/15"
          : "bg-rose-50 text-rose-600 ring-rose-600/15"
      }`}
    >
      {isUp ? <MdTrendingUp className="text-xs" /> : <MdTrendingDown className="text-xs" />}
      {rounded}%
    </span>
  );
}
