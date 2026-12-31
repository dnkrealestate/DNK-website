"use client";

export const DATE_RANGES = [
  { value: 1, label: "24h" },
  { value: 7, label: "7d" },
  { value: 30, label: "30d" },
  { value: 182, label: "6m" },
  { value: 365, label: "12m" },
];

export default function DateRangeSelect({ value, onChange }) {
  return (
    <div className="inline-flex flex-wrap items-center gap-0.5 rounded-xl border border-slate-200/80 bg-slate-100/90 p-1">
      {DATE_RANGES.map((range) => (
        <button
          key={range.value}
          type="button"
          onClick={() => onChange(range.value)}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
            value === range.value
              ? "bg-white text-[#0F2C45] shadow-sm ring-1 ring-slate-200/60"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          {range.label}
        </button>
      ))}
    </div>
  );
}
