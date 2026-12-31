"use client";

const DEFAULT_COLORS = [
  "#0D9488", // teal
  "#0F2C45", // navy
  "#CE8745", // DNK gold
  "#6366F1", // indigo
  "#EC4899", // pink
  "#94A3B8", // slate
];

export default function DonutChart({
  items = [],
  centerLabel = "Total",
  size = 148,
  strokeWidth = 22,
}) {
  const total = items.reduce((sum, i) => sum + Number(i.value || 0), 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-6 text-center">
        <div
          className="flex items-center justify-center rounded-full border-[16px] border-slate-100 text-xs font-medium text-slate-400"
          style={{ width: size, height: size }}
        >
          No data
        </div>
      </div>
    );
  }

  let cumulativeOffset = 0;
  const segments = items
    .filter((i) => i.value > 0)
    .map((item, idx) => {
      const fraction = item.value / total;
      const dash = fraction * circumference;
      const gap = circumference - dash;
      const offset = -cumulativeOffset;
      cumulativeOffset += dash;
      return {
        ...item,
        color: item.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length],
        dash,
        gap,
        offset,
        pct: Math.round(fraction * 100),
      };
    });

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#F1F5F9"
            strokeWidth={strokeWidth}
          />
          {segments.map((seg) => (
            <circle
              key={seg.label}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${seg.dash} ${seg.gap}`}
              strokeDashoffset={seg.offset}
              className="transition-all duration-300"
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold tabular-nums text-slate-900">
            {total.toLocaleString()}
          </span>
          <span className="text-[11px] font-medium text-slate-400">{centerLabel}</span>
        </div>
      </div>

      <ul className="w-full min-w-0 flex-1 space-y-2.5">
        {segments.map((seg) => (
          <li key={seg.label} className="flex items-center justify-between gap-3 text-xs">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: seg.color }}
              />
              <span className="truncate font-medium text-slate-700" title={seg.label}>
                {seg.label}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2 tabular-nums">
              <span className="font-semibold text-slate-900">
                {seg.value.toLocaleString()}
              </span>
              <span className="w-9 text-right text-slate-400">{seg.pct}%</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
